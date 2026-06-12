import uploadImage from "../services/cloudinaryService.js";
import Product from "../models/product.model.js";
import mongoose from "mongoose";
import { notifyUser } from "../services/notificationService.js";

export const createAuction = async (req, res) => {
  try {
    const {
      itemName,
      startingPrice,
      itemDescription,
      itemCategory,
      itemStartDate,
      itemEndDate,
      variety,
      quantity,
      grade,
      origin,
      moistureContent,
      harvestDate,
    } = req.body;
    let imageUrl = "";

    if (req.file) {
      try {
        imageUrl = await uploadImage(req.file);
      } catch (error) {
        return res.status(500).json({
          message: "Error uploading image to Cloudinary",
          error: error.message,
        });
      }
    }

    const start = itemStartDate ? new Date(itemStartDate) : new Date();
    const end = new Date(itemEndDate);
    if (end <= start) {
      return res
        .status(400)
        .json({ message: "Auction end date must be after start date" });
    }

    const newAuction = new Product({
      itemName,
      startingPrice,
      currentPrice: startingPrice,
      itemDescription,
      itemCategory,
      itemPhoto: imageUrl,
      itemStartDate: start,
      itemEndDate: end,
      seller: req.user.id,
      variety: variety || undefined,
      quantity: quantity ? Number(quantity) : undefined,
      grade: grade || undefined,
      origin: origin || undefined,
      moistureContent: moistureContent ? Number(moistureContent) : undefined,
      harvestDate: harvestDate ? new Date(harvestDate) : undefined,
    });
    await newAuction.save();

    // Emit new lot event
    const io = req.app.get("io");
    if (io) {
      io.emit("newLot", {
        _id: newAuction._id,
        itemName: newAuction.itemName,
        currentPrice: newAuction.currentPrice,
        variety: newAuction.variety,
      });
    }

    res
      .status(201)
      .json({ message: "Auction created successfully", newAuction });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating auction", error: error.message });
  }
};

export const showAuction = async (req, res) => {
  try {
    const auction = await Product.find({ itemEndDate: { $gt: new Date() } })
      .populate("seller", "name")
      .populate("variety", "name slug")
      .select(
        "itemName itemDescription currentPrice bids itemEndDate itemCategory itemPhoto seller variety quantity grade origin moistureContent",
      )
      .sort({ createdAt: -1 });
    const formatted = auction.map((auction) => ({
      _id: auction._id,
      itemName: auction.itemName,
      itemDescription: auction.itemDescription,
      currentPrice: auction.currentPrice,
      bidsCount: auction.bids.length,
      timeLeft: Math.max(0, new Date(auction.itemEndDate) - new Date()),
      itemCategory: auction.itemCategory,
      sellerName: auction.seller.name,
      itemPhoto: auction.itemPhoto,
      variety: auction.variety,
      quantity: auction.quantity,
      grade: auction.grade,
      origin: auction.origin,
      moistureContent: auction.moistureContent,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error fetching auctions", error: error.message });
  }
};

export const auctionById = async (req, res) => {
  try {
    const { id } = req.params;
    const auction = await Product.findById(id)
      .populate("seller", "name")
      .populate("bids.bidder", "name");
    auction.bids.sort((a, b) => new Date(b.bidTime) - new Date(a.bidTime));
    res.status(200).json(auction);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error fetching auctions", error: error.message });
  }
};

export const placeBid = async (req, res) => {
  try {
    const { bidAmount } = req.body;
    const user = req.user.id;
    const { id } = req.params;

    const product = await Product.findById(id).populate("bids.bidder", "name");
    if (!product) return res.status(404).json({ message: "Auction not found" });

    if (new Date(product.itemEndDate) < new Date())
      return res.status(400).json({ message: "Auction has already ended" });

    const minBid = Math.max(product.currentPrice, product.startingPrice) + 1;
    const maxBid = Math.max(product.currentPrice, product.startingPrice) + 100;
    if (bidAmount < minBid)
      return res
        .status(400)
        .json({ message: `Bid must be at least Rs ${minBid}` });
    if (bidAmount > maxBid)
      return res
        .status(400)
        .json({ message: `Bid must be at max Rs ${maxBid}` });

    // Find previous highest bidder to notify
    const prevHighestBidder = product.bids.length > 0
      ? product.bids[product.bids.length - 1].bidder._id?.toString() || product.bids[product.bids.length - 1].bidder.toString()
      : null;

    product.bids.push({
      bidder: user,
      bidAmount: bidAmount,
    });

    product.currentPrice = bidAmount;
    await product.save();

    // Notify previous highest bidder (if different from current bidder)
    if (prevHighestBidder && prevHighestBidder !== user) {
      await notifyUser(
        prevHighestBidder,
        "outbid",
        "You've Been Outbid!",
        `Someone placed a higher bid of Rs ${bidAmount.toLocaleString("en-IN")} on "${product.itemName}". Bid now to stay in the lead!`,
        product._id,
        { lotName: product.itemName, newPrice: bidAmount }
      );
    }

    // Emit real-time bid event
    const io = req.app.get("io");
    if (io) {
      const bidData = {
        lotId: id,
        bidAmount,
        bidderId: user,
        currentPrice: bidAmount,
        bidsCount: product.bids.length,
        timestamp: new Date(),
      };
      io.to(`lot:${id}`).emit("bidPlaced", bidData);

      // Emit variety price update
      if (product.variety) {
        io.to(`variety:${product.variety}`).emit("priceUpdate", {
          varietyId: product.variety,
          latestPrice: bidAmount,
          lotId: id,
        });
        io.emit("marketUpdate", {
          varietyId: product.variety,
          latestPrice: bidAmount,
          lotId: id,
        });
      }
    }

    res.status(200).json({ message: "Bid placed successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error placing bid", error: error.message });
  }
};

export const dashboardData = async (req, res) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const dateNow = new Date();
    const stats = await Product.aggregate([
      {
        $facet: {
          totalAuctions: [{ $count: "count" }],
          userAuctionCount: [
            { $match: { seller: userObjectId } },
            { $count: "count" },
          ],
          activeAuctions: [
            {
              $match: {
                itemStartDate: { $lte: dateNow },
                itemEndDate: { $gte: dateNow },
              },
            },
            { $count: "count" },
          ],
          totalVolume: [
            {
              $match: {
                itemEndDate: { $gte: dateNow },
                quantity: { $exists: true },
              },
            },
            { $group: { _id: null, total: { $sum: "$quantity" } } },
          ],
        },
      },
    ]);

    const totalAuctions = stats[0].totalAuctions[0]?.count || 0;
    const userAuctionCount = stats[0].userAuctionCount[0]?.count || 0;
    const activeAuctions = stats[0].activeAuctions[0]?.count || 0;
    const totalVolume = stats[0].totalVolume[0]?.total || 0;

    const globalAuction = await Product.find({ itemEndDate: { $gt: dateNow } })
      .populate("seller", "name")
      .populate("variety", "name slug")
      .sort({ createdAt: -1 })
      .limit(6);
    const latestAuctions = globalAuction.map((auction) => ({
      _id: auction._id,
      itemName: auction.itemName,
      itemDescription: auction.itemDescription,
      currentPrice: auction.currentPrice,
      bidsCount: auction.bids.length,
      timeLeft: Math.max(0, new Date(auction.itemEndDate) - new Date()),
      itemCategory: auction.itemCategory,
      sellerName: auction.seller.name,
      itemPhoto: auction.itemPhoto,
      variety: auction.variety,
      quantity: auction.quantity,
      grade: auction.grade,
      origin: auction.origin,
    }));

    const userAuction = await Product.find({ seller: userObjectId })
      .populate("seller", "name")
      .populate("variety", "name slug")
      .sort({ createdAt: -1 })
      .limit(3);
    const latestUserAuctions = userAuction.map((auction) => ({
      _id: auction._id,
      itemName: auction.itemName,
      itemDescription: auction.itemDescription,
      currentPrice: auction.currentPrice,
      bidsCount: auction.bids.length,
      timeLeft: Math.max(0, new Date(auction.itemEndDate) - new Date()),
      itemCategory: auction.itemCategory,
      sellerName: auction.seller.name,
      itemPhoto: auction.itemPhoto,
      variety: auction.variety,
      quantity: auction.quantity,
      grade: auction.grade,
    }));

    return res.status(200).json({
      totalAuctions,
      userAuctionCount,
      activeAuctions,
      totalVolume,
      latestAuctions,
      latestUserAuctions,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error getting dashboard data", error: error.message });
  }
};

export const myAuction = async (req, res) => {
  try {
    const auction = await Product.find({ seller: req.user.id })
      .populate("seller", "name")
      .select(
        "itemName itemDescription currentPrice bids itemEndDate itemCategory itemPhoto seller",
      )
      .sort({ createdAt: -1 });
    const formatted = auction.map((auction) => ({
      _id: auction._id,
      itemName: auction.itemName,
      itemDescription: auction.itemDescription,
      currentPrice: auction.currentPrice,
      bidsCount: auction.bids.length,
      timeLeft: Math.max(0, new Date(auction.itemEndDate) - new Date()),
      itemCategory: auction.itemCategory,
      sellerName: auction.seller.name,
      itemPhoto: auction.itemPhoto,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error fetching auctions", error: error.message });
  }
};
