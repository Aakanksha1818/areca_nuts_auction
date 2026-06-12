import Razorpay from "razorpay";
import crypto from "crypto";
import Payment from "../models/payment.model.js";
import Product from "../models/product.model.js";
import { env } from "../config/env.config.js";
import { notifyUser } from "../services/notificationService.js";

const razorpay = new Razorpay({
  key_id: env.razorpay_key_id,
  key_secret: env.razorpay_key_secret,
});

/**
 * POST /payment/create-order
 * Create a Razorpay order for the winning bid
 */
export const createOrder = async (req, res) => {
  try {
    const { lotId } = req.body;
    const buyerId = req.user.id;

    const lot = await Product.findById(lotId).populate("seller", "name email");
    if (!lot) return res.status(404).json({ message: "Auction not found" });

    // Verify: auction must be ended, user must be the winner
    if (!lot.isSold || lot.status === "active") {
      return res.status(400).json({ message: "Auction is not ready for payment" });
    }
    if (lot.winner?.toString() !== buyerId) {
      return res.status(403).json({ message: "Only the winner can pay for this auction" });
    }

    // Check if payment already exists
    const existing = await Payment.findOne({ lot: lotId, status: { $in: ["created", "authorized", "captured"] } });
    if (existing && existing.status !== "created") {
      return res.status(400).json({ message: "Payment already in progress" });
    }

    const amountInPaise = lot.currentPrice * 100;

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `arecabid_${lotId}_${Date.now()}`,
      notes: {
        lotId: lotId.toString(),
        buyerId: buyerId.toString(),
        sellerId: lot.seller._id.toString(),
      },
    });

    // Save or update payment record
    let payment;
    if (existing) {
      existing.orderId = order.id;
      existing.amount = amountInPaise;
      payment = await existing.save();
    } else {
      payment = await Payment.create({
        orderId: order.id,
        lot: lotId,
        buyer: buyerId,
        seller: lot.seller._id,
        amount: amountInPaise,
        currency: "INR",
        status: "created",
      });
    }

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: env.razorpay_key_id,
      lotName: lot.itemName,
      sellerName: lot.seller.name,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating payment order", error: error.message });
  }
};

/**
 * POST /payment/verify
 * Verify Razorpay payment signature and update status
 */
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Verify signature
    const generatedSignature = crypto
      .createHmac("sha256", env.razorpay_key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    // Update payment record
    const payment = await Payment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      {
        paymentId: razorpay_payment_id,
        status: "authorized",
        escrowHeld: true,
      },
      { new: true }
    ).populate("lot", "itemName seller");

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    // Update product status
    await Product.findByIdAndUpdate(payment.lot._id || payment.lot, { status: "paid" });

    // Notify seller about payment
    const lotDoc = await Product.findById(payment.lot._id || payment.lot).populate("variety", "name");
    if (lotDoc) {
      await notifyUser(
        payment.seller,
        "payment_received",
        "Payment Received!",
        `Buyer paid Rs ${(payment.amount / 100).toLocaleString("en-IN")} for "${lotDoc.itemName}". Funds held in escrow.`,
        lotDoc._id,
        { lotName: lotDoc.itemName, amount: payment.amount / 100 }
      );
    }

    res.status(200).json({ message: "Payment verified successfully", payment });
  } catch (error) {
    res.status(500).json({ message: "Error verifying payment", error: error.message });
  }
};

/**
 * POST /payment/release
 * Release escrow payment (buyer confirms delivery or seller marks delivered)
 */
export const releasePayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    const userId = req.user.id;

    const payment = await Payment.findById(paymentId).populate("lot", "itemName seller");
    if (!payment) return res.status(404).json({ message: "Payment not found" });

    // Only buyer or seller can release
    if (payment.buyer.toString() !== userId && payment.seller.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to release this payment" });
    }

    if (payment.status !== "authorized") {
      return res.status(400).json({ message: `Payment cannot be released (current status: ${payment.status})` });
    }

    // In production, call Razorpay capture API here
    // await razorpay.payments.capture(payment.paymentId, payment.amount, "INR");

    payment.status = "released";
    payment.escrowHeld = false;
    payment.releasedAt = new Date();
    await payment.save();

    // Update product status
    await Product.findByIdAndUpdate(payment.lot._id || payment.lot, { status: "delivered" });

    // Notify buyer
    const lotDoc = await Product.findById(payment.lot._id || payment.lot);
    if (lotDoc) {
      await notifyUser(
        payment.buyer,
        "payment_released",
        "Payment Released",
        `Payment of Rs ${(payment.amount / 100).toLocaleString("en-IN")} released for "${lotDoc.itemName}". Transaction complete!`,
        lotDoc._id,
        { lotName: lotDoc.itemName, amount: payment.amount / 100 }
      );
    }

    res.status(200).json({ message: "Payment released successfully", payment });
  } catch (error) {
    res.status(500).json({ message: "Error releasing payment", error: error.message });
  }
};

/**
 * GET /payment/:lotId
 * Get payment details for a specific lot
 */
export const getPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findOne({ lot: req.params.lotId })
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("lot", "itemName currentPrice");

    if (!payment) {
      return res.status(404).json({ message: "No payment found for this lot" });
    }

    res.status(200).json(payment);
  } catch (error) {
    res.status(500).json({ message: "Error fetching payment", error: error.message });
  }
};

/**
 * GET /payment
 * Get all payments for the current user (buyer or seller)
 */
export const getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const payments = await Payment.find({
      $or: [{ buyer: userId }, { seller: userId }],
    })
      .populate("buyer", "name")
      .populate("seller", "name")
      .populate("lot", "itemName quantity variety")
      .sort({ createdAt: -1 });

    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ message: "Error fetching payments", error: error.message });
  }
};
