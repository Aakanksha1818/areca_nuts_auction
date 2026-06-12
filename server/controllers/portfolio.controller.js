import Product from "../models/product.model.js";
import mongoose from "mongoose";

export const getPortfolio = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const now = new Date();

    // Active bids: lots where user has bid and auction still active
    const activeBids = await Product.find({
      "bids.bidder": userId,
      itemEndDate: { $gt: now },
    })
      .populate("seller", "name")
      .populate("variety", "name slug")
      .sort({ "bids.bidTime": -1 });

    const formattedActive = activeBids.map((lot) => {
      const userBids = lot.bids.filter((b) => b.bidder.toString() === req.user.id);
      const highestUserBid = Math.max(...userBids.map((b) => b.bidAmount));
      const isLeading = lot.currentPrice === highestUserBid;
      return {
        _id: lot._id,
        itemName: lot.itemName,
        variety: lot.variety,
        quantity: lot.quantity,
        grade: lot.grade,
        currentPrice: lot.currentPrice,
        yourBid: highestUserBid,
        isLeading,
        timeLeft: Math.max(0, new Date(lot.itemEndDate) - now),
        itemPhoto: lot.itemPhoto,
        bidsCount: lot.bids.length,
      };
    });

    // Won auctions: ended lots where user is the highest bidder
    const wonAuctions = await Product.find({
      itemEndDate: { $lte: now },
      "bids.bidder": userId,
    })
      .populate("variety", "name slug")
      .sort({ itemEndDate: -1 })
      .limit(20);

    const formattedWon = wonAuctions
      .filter((lot) => {
        const highestBid = lot.bids.reduce(
          (max, b) => (b.bidAmount > max.bidAmount ? b : max),
          lot.bids[0]
        );
        return highestBid && highestBid.bidder.toString() === req.user.id;
      })
      .map((lot) => {
        const userBids = lot.bids.filter((b) => b.bidder.toString() === req.user.id);
        const winningBid = Math.max(...userBids.map((b) => b.bidAmount));
        return {
          _id: lot._id,
          itemName: lot.itemName,
          variety: lot.variety,
          quantity: lot.quantity,
          grade: lot.grade,
          winningBid,
          endDate: lot.itemEndDate,
          itemPhoto: lot.itemPhoto,
        };
      });

    // Stats
    const totalActiveBids = formattedActive.length;
    const totalWon = formattedWon.length;
    const totalInvestment = formattedWon.reduce((sum, w) => sum + w.winningBid, 0);

    // All bids user ever placed on ended auctions
    const allEndedBids = await Product.countDocuments({
      itemEndDate: { $lte: now },
      "bids.bidder": userId,
    });
    const winRate = allEndedBids > 0 ? Math.round((totalWon / allEndedBids) * 100) : 0;

    res.status(200).json({
      activeBids: formattedActive,
      wonAuctions: formattedWon,
      stats: {
        totalActiveBids,
        totalWon,
        totalInvestment,
        winRate,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching portfolio", error: error.message });
  }
};
