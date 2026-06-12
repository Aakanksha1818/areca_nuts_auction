import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";
import { Resend } from "resend";
import { env } from "../config/env.config.js";
import {
  outbidEmail,
  auctionWonEmail,
  auctionEndedSellerEmail,
  paymentReceivedEmail,
  paymentReleasedEmail,
  auctionEndingSoonEmail,
} from "./emailTemplates.js";

const resend = env.resend_api_key ? new Resend(env.resend_api_key) : null;

/**
 * Create an in-app notification and emit via socket
 */
export const createNotification = async (userId, type, title, message, lotId = null) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      lot: lotId,
    });

    // Emit real-time notification via socket
    try {
      const auctionSocketMod = await import("../sockets/auctionSocket.js");
      const io = auctionSocketMod.default.io;
      if (io) {
        io.to(`user:${userId}`).emit("newNotification", {
          _id: notification._id,
          type,
          title,
          message,
          lot: lotId,
          read: false,
          createdAt: notification.createdAt,
        });
      }
    } catch (socketErr) {
      console.log("Socket emit skipped:", socketErr.message);
    }

    return notification;
  } catch (err) {
    console.error("Error creating notification:", err.message);
  }
};

/**
 * Send email notification via Resend
 */
export const sendEmailNotification = async (userEmail, userName, type, data) => {
  if (!env.resend_api_key) return;

  let subject, html;

  switch (type) {
    case "outbid":
      subject = `You've been outbid on "${data.lotName}"`;
      html = outbidEmail(data.lotName, data.newPrice);
      break;
    case "auction_won":
      subject = `Congratulations! You won "${data.lotName}"`;
      html = auctionWonEmail(data.lotName, data.winningBid);
      break;
    case "auction_ended":
      subject = `Your auction "${data.lotName}" has ended`;
      html = auctionEndedSellerEmail(data.lotName, data.finalPrice, data.buyerName);
      break;
    case "payment_received":
      subject = `Payment received for "${data.lotName}"`;
      html = paymentReceivedEmail(data.lotName, data.amount);
      break;
    case "payment_released":
      subject = `Payment released for "${data.lotName}"`;
      html = paymentReleasedEmail(data.lotName, data.amount);
      break;
    case "auction_ending_soon":
      subject = `Auction "${data.lotName}" ending soon!`;
      html = auctionEndingSoonEmail(data.lotName, data.timeLeft);
      break;
    default:
      return;
  }

  try {
    if (resend) {
      await resend.emails.send({
        from: "ArecaBid <onboarding@resend.dev>",
        to: userEmail,
        subject,
        html,
      });
    }
  } catch (err) {
    console.error("Email send failed:", err.message);
  }
};

/**
 * Notify a user (in-app + email) for a specific event
 */
export const notifyUser = async (userId, type, title, message, lotId, emailData) => {
  // Create in-app notification
  await createNotification(userId, type, title, message, lotId);

  // Send email if data provided
  if (emailData) {
    try {
      const user = await User.findById(userId).select("email name");
      if (user) {
        await sendEmailNotification(user.email, user.name, type, emailData);
      }
    } catch (err) {
      console.error("Email notification skipped:", err.message);
    }
  }
};
