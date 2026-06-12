import Variety from "../models/variety.model.js";
import Product from "../models/product.model.js";
import mongoose from "mongoose";

export const getAllVarieties = async (req, res) => {
  try {
    const varieties = await Variety.find({ isActive: true }).sort({ name: 1 });
    const now = new Date();

    const varietiesWithStats = await Promise.all(
      varieties.map(async (v) => {
        const activeLots = await Product.countDocuments({
          variety: v._id,
          itemEndDate: { $gt: now },
        });

        const avgPriceResult = await Product.aggregate([
          { $match: { variety: v._id, itemEndDate: { $gt: now }, currentPrice: { $gt: 0 } } },
          { $group: { _id: null, avgPrice: { $avg: "$currentPrice" } } },
        ]);

        const avgPrice = avgPriceResult[0]?.avgPrice || v.basePrice;

        // 24h price change - compare avg of lots ending in last 24h vs current
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const prevAvgResult = await Product.aggregate([
          {
            $match: {
              variety: v._id,
              "bids.bidTime": { $gte: yesterday, $lte: now },
            },
          },
          { $unwind: "$bids" },
          { $match: { "bids.bidTime": { $gte: yesterday } } },
          {
            $group: {
              _id: null,
              earliestAvg: {
                $avg: {
                  $cond: [
                    { $lt: ["$bids.bidTime", new Date(now.getTime() - 12 * 60 * 60 * 1000)] },
                    "$bids.bidAmount",
                    null,
                  ],
                },
              },
            },
          },
        ]);

        const prevAvg = prevAvgResult[0]?.earliestAvg || v.basePrice;
        const change = prevAvg > 0 ? ((avgPrice - prevAvg) / prevAvg) * 100 : 0;

        return {
          _id: v._id,
          name: v.name,
          slug: v.slug,
          description: v.description,
          origin: v.origin,
          characteristics: v.characteristics,
          image: v.image,
          basePrice: v.basePrice,
          avgPrice: Math.round(avgPrice * 100) / 100,
          change24h: Math.round(change * 100) / 100,
          activeLots,
        };
      })
    );

    res.status(200).json(varietiesWithStats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching varieties", error: error.message });
  }
};

export const getVarietyById = async (req, res) => {
  try {
    const { id } = req.params;
    const variety = await Variety.findById(id);
    if (!variety) return res.status(404).json({ message: "Variety not found" });

    const now = new Date();
    const activeLots = await Product.countDocuments({
      variety: id,
      itemEndDate: { $gt: now },
    });

    const priceStats = await Product.aggregate([
      { $match: { variety: variety._id, itemEndDate: { $gt: now }, currentPrice: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          avgPrice: { $avg: "$currentPrice" },
          minPrice: { $min: "$currentPrice" },
          maxPrice: { $max: "$currentPrice" },
          totalVolume: { $sum: "$quantity" },
        },
      },
    ]);

    const stats = priceStats[0] || {
      avgPrice: variety.basePrice,
      minPrice: variety.basePrice,
      maxPrice: variety.basePrice,
      totalVolume: 0,
    };

    res.status(200).json({
      ...variety.toObject(),
      activeLots,
      avgPrice: Math.round(stats.avgPrice * 100) / 100,
      minPrice: stats.minPrice,
      maxPrice: stats.maxPrice,
      totalVolume: stats.totalVolume || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching variety", error: error.message });
  }
};

export const getVarietyLots = async (req, res) => {
  try {
    const { id } = req.params;
    const { grade, minPrice, maxPrice, sort = "createdAt", order = "desc", page = 1, limit = 12 } = req.query;

    const now = new Date();
    const filter = { variety: id, itemEndDate: { $gt: now } };

    if (grade) filter.grade = grade;
    if (minPrice || maxPrice) {
      filter.currentPrice = {};
      if (minPrice) filter.currentPrice.$gte = Number(minPrice);
      if (maxPrice) filter.currentPrice.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOrder = order === "asc" ? 1 : -1;

    const [lots, total] = await Promise.all([
      Product.find(filter)
        .populate("seller", "name")
        .populate("variety", "name slug")
        .sort({ [sort]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    const formatted = lots.map((lot) => ({
      _id: lot._id,
      itemName: lot.itemName,
      itemDescription: lot.itemDescription,
      currentPrice: lot.currentPrice,
      startingPrice: lot.startingPrice,
      bidsCount: lot.bids.length,
      timeLeft: Math.max(0, new Date(lot.itemEndDate) - now),
      itemCategory: lot.itemCategory,
      sellerName: lot.seller?.name,
      itemPhoto: lot.itemPhoto,
      variety: lot.variety,
      quantity: lot.quantity,
      grade: lot.grade,
      origin: lot.origin,
      moistureContent: lot.moistureContent,
    }));

    res.status(200).json({
      lots: formatted,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching lots", error: error.message });
  }
};

export const getVarietyPriceHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { period = "7d" } = req.query;

    let days = 7;
    if (period === "30d") days = 30;
    if (period === "90d") days = 90;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const history = await Product.aggregate([
      { $match: { variety: new mongoose.Types.ObjectId(id) } },
      { $unwind: "$bids" },
      { $match: { "bids.bidTime": { $gte: startDate } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$bids.bidTime" },
          },
          avgPrice: { $avg: "$bids.bidAmount" },
          maxPrice: { $max: "$bids.bidAmount" },
          minPrice: { $min: "$bids.bidAmount" },
          volume: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const formatted = history.map((h) => ({
      date: h._id,
      avgPrice: Math.round(h.avgPrice * 100) / 100,
      maxPrice: h.maxPrice,
      minPrice: h.minPrice,
      volume: h.volume,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ message: "Error fetching price history", error: error.message });
  }
};
