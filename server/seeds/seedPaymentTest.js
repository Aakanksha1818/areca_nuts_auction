import mongoose from "mongoose";
import { env } from "../config/env.config.js";
import Variety from "../models/variety.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import bcrypt from "bcrypt";

/**
 * Seeds a test scenario for payment flow:
 * - Seller: seller@arecabid.com / demo123
 * - Buyer: buyer@arecabid.com / demo123
 * - One ENDED auction with the buyer as winner (ready for payment)
 * - One ACTIVE auction (for normal bidding)
 */

const seedPaymentTest = async () => {
  try {
    await mongoose.connect(env.mongo_uri);
    console.log("Connected to MongoDB\n");

    const hashedPassword = await bcrypt.hash("demo123", 10);

    // Create seller
    let seller = await User.findOne({ email: "seller@arecabid.com" });
    if (!seller) {
      seller = await User.create({
        name: "Test Seller",
        email: "seller@arecabid.com",
        password: hashedPassword,
        role: "user",
      });
      console.log("Created seller: seller@arecabid.com / demo123");
    } else {
      console.log("Seller already exists");
    }

    // Create buyer
    let buyer = await User.findOne({ email: "buyer@arecabid.com" });
    if (!buyer) {
      buyer = await User.create({
        name: "Test Buyer",
        email: "buyer@arecabid.com",
        password: hashedPassword,
        role: "user",
      });
      console.log("Created buyer: buyer@arecabid.com / demo123");
    } else {
      console.log("Buyer already exists");
    }

    // Ensure a variety exists
    let variety = await Variety.findOne({ slug: "red-supari" });
    if (!variety) {
      variety = await Variety.create({
        name: "Red Supari (Lal)",
        slug: "red-supari",
        description: "Traditional red-hued betel nut with a rich, earthy flavor.",
        origin: "Maharashtra",
        characteristics: "Deep red color, firm texture, strong earthy flavor",
        basePrice: 380,
        image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80",
      });
      console.log("Created Red Supari variety");
    }

    const now = new Date();

    // --- ENDED AUCTION (with buyer as winner) ---
    await Product.deleteMany({ itemName: /Payment Test/i });

    const endedAuction = await Product.create({
      itemName: "Payment Test - Ended Red Supari 50kg",
      itemDescription: "This auction has ended. Login as buyer@arecabid.com to test the payment flow. The 'Pay Now' button should appear.",
      itemCategory: "Red Supari (Lal)",
      itemPhoto: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80",
      startingPrice: 380,
      currentPrice: 420,
      itemStartDate: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      itemEndDate: new Date(now.getTime() - 1 * 60 * 60 * 1000), // 1 hour ago (already ended)
      seller: seller._id,
      variety: variety._id,
      quantity: 50,
      grade: "Premium",
      origin: "Maharashtra",
      moistureContent: 14,
      harvestDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      isSold: true,
      status: "ended",
      winner: buyer._id,
      bids: [
        { bidder: seller._id, bidAmount: 390, bidTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
        { bidder: buyer._id, bidAmount: 410, bidTime: new Date(now.getTime() - 1.5 * 24 * 60 * 60 * 1000) },
        { bidder: buyer._id, bidAmount: 420, bidTime: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      ],
    });
    console.log(`\nCreated ENDED auction (ID: ${endedAuction._id})`);
    console.log("  Winner: buyer@arecabid.com");
    console.log("  Final price: Rs 420");

    // --- ACTIVE AUCTION (for normal bidding) ---
    const activeAuction = await Product.create({
      itemName: "Payment Test - Active White Supari 100kg",
      itemDescription: "This auction is active. Login as buyer@arecabid.com to place bids. The seller is seller@arecabid.com.",
      itemCategory: "Red Supari (Lal)",
      itemPhoto: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80",
      startingPrice: 380,
      currentPrice: 380,
      itemStartDate: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      itemEndDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), // 24 hours from now
      seller: seller._id,
      variety: variety._id,
      quantity: 100,
      grade: "Premium",
      origin: "Maharashtra",
      moistureContent: 12,
      harvestDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      isSold: false,
      status: "active",
      bids: [],
    });
    console.log(`\nCreated ACTIVE auction (ID: ${activeAuction._id})`);

    console.log("\n========================================");
    console.log("  PAYMENT TEST DATA READY");
    console.log("========================================");
    console.log("\n  Test accounts:");
    console.log("    Seller: seller@arecabid.com / demo123");
    console.log("    Buyer:  buyer@arecabid.com / demo123");
    console.log("\n  To test payment:");
    console.log("    1. Login as BUYER (buyer@arecabid.com)");
    console.log("    2. Go to 'Payment Test - Ended Red Supari 50kg'");
    console.log("    3. You'll see 'You Won This Auction!' + 'Pay Now' button");
    console.log("    4. Click Pay Now -> Razorpay checkout opens");
    console.log("\n  To test bidding:");
    console.log("    1. Login as BUYER (buyer@arecabid.com)");
    console.log("    2. Go to 'Payment Test - Active White Supari 100kg'");
    console.log("    3. Place a bid");
    console.log("========================================\n");

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

seedPaymentTest();
