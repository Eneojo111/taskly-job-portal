
import express from "express";

import {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  removeNotification,
} from "../controllers/notification.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// All notification routes require authentication.
router.use(protect);

// GET /api/v1/notifications/my-notifications
router.get("/my-notifications", getMyNotifications);

// GET /api/v1/notifications/unread-count
router.get("/unread-count", getUnreadCount);

// PATCH /api/v1/notifications/read-all
router.patch("/read-all", markAllAsRead);

// PATCH /api/v1/notifications/:notificationId/read
router.patch("/:notificationId/read", markAsRead);

// DELETE /api/v1/notifications/:notificationId
router.delete("/:notificationId", removeNotification);

export default router;