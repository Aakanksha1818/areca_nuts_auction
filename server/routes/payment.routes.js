import express from "express";
import { secureRoute } from "../middleware/auth.middleware.js";
import {
  createOrder,
  verifyPayment,
  releasePayment,
  getPaymentStatus,
  getUserPayments,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-order", secureRoute, createOrder);
router.post("/verify", secureRoute, verifyPayment);
router.post("/release", secureRoute, releasePayment);
router.get("/", secureRoute, getUserPayments);
router.get("/:lotId", secureRoute, getPaymentStatus);

export default router;
