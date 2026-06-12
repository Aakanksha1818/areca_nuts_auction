import express from "express";
import { secureRoute } from "../middleware/auth.middleware.js";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", secureRoute, getNotifications);
router.patch("/read-all", secureRoute, markAllAsRead);
router.patch("/:id/read", secureRoute, markAsRead);
router.delete("/:id", secureRoute, deleteNotification);

export default router;
