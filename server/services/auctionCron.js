import cron from "node-cron";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import { notifyUser } from "./notificationService.js";

/**
 * Initialize auction lifecycle cron jobs
 */
const initAuctionCron = (io) => {
  // Run every minute: close expired auctions
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();
      const expiredAuctions = await Product.find({
        itemEndDate: { $lt: now },
        isSold: false,
        status: { $in: ["active"] },
      }).populate("seller", "name email").populate("variety", "name");

      for (const auction of expiredAuctions) {
        const lastBid = auction.bids.length > 0 ? auction.bids[auction.bids.length - 1] : null;
        const winnerId = lastBid ? lastBid.bidder : null;

        // Update auction status
        auction.winner = winnerId;
        auction.isSold = !!winnerId;
        auction.status = "ended";
        await auction.save();

        // Emit socket event
        if (io) {
          io.to(`lot:${auction._id}`).emit("auctionEnded", {
            lotId: auction._id.toString(),
            winnerId: winnerId?.toString(),
            finalPrice: auction.currentPrice,
            isSold: auction.isSold,
          });
        }

        // Get buyer name for seller email
        let buyerName = null;
        if (winnerId) {
          const winner = await User.findById(winnerId).select("name email");
          buyerName = winner?.name || "Unknown";

          // Notify winner
          await notifyUser(
            winnerId,
            "auction_won",
            "You Won the Auction!",
            `You won "${auction.itemName}" with a bid of Rs ${auction.currentPrice.toLocaleString("en-IN")}. Proceed to payment.`,
            auction._id,
            { lotName: auction.itemName, winningBid: auction.currentPrice }
          );
        }

        // Notify seller
        if (auction.seller?._id) {
          await notifyUser(
            auction.seller._id,
            "auction_ended",
            "Auction Ended",
            `Your auction "${auction.itemName}" has ended${buyerName ? ` and was sold for Rs ${auction.currentPrice.toLocaleString("en-IN")}` : " with no bids"}.`,
            auction._id,
            { lotName: auction.itemName, finalPrice: auction.currentPrice, buyerName }
          );
        }

        console.log(`[Cron] Auction ${auction._id} closed. Winner: ${winnerId || "none"}`);
      }
    } catch (err) {
      console.error("[Cron] Error closing auctions:", err.message);
    }
  });

  // Run every 30 minutes: notify about auctions ending within 1 hour
  cron.schedule("*/30 * * * *", async () => {
    try {
      const now = new Date();
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

      const endingSoon = await Product.find({
        itemEndDate: { $gt: now, $lte: oneHourLater },
        status: "active",
        isSold: false,
        bids: { $not: { $size: 0 } }, // only auctions with bids
      }).populate("variety", "name");

      for (const auction of endingSoon) {
        // Find all unique bidders
        const bidderIds = [...new Set(auction.bids.map((b) => b.bidder.toString()))];
        const timeLeft = Math.round((new Date(auction.itemEndDate) - now) / (1000 * 60));

        for (const bidderId of bidderIds) {
          await notifyUser(
            bidderId,
            "auction_ending_soon",
            "Auction Ending Soon!",
            `"${auction.itemName}" is ending in ${timeLeft} minutes. Don't miss out!`,
            auction._id,
            { lotName: auction.itemName, timeLeft: `${timeLeft} minutes left` }
          );
        }
      }
    } catch (err) {
      console.error("[Cron] Error sending ending-soon alerts:", err.message);
    }
  });

  console.log("[Cron] Auction cron jobs initialized");
};

export default initAuctionCron;
