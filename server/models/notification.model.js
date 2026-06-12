import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: [
      "outbid",
      "auction_won",
      "auction_ended",
      "payment_received",
      "payment_released",
      "auction_ending_soon",
    ],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  lot: {
    type: mongoose.Schema.ObjectId,
    ref: "Product",
  },
  read: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

// Index for fast unread count queries
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
