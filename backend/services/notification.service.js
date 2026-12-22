
import mongoose from "mongoose";
import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";

// CREATE NOTIFICATION
export const createNotification = async ({
  recipient,
  type = "general",
  title,
  message,
  relatedJob = null,
  relatedApplication = null,
  relatedInterview = null,
}) => {
  if (!mongoose.Types.ObjectId.isValid(recipient)) {
    throw new Error("A valid notification recipient is required");
  }

  const user = await User.findById(recipient);

  if (!user || !user.isActive) {
    throw new Error("Notification recipient does not exist or is inactive");
  }

  return await Notification.create({
    recipient,
    type,
    title,
    message,
    relatedJob,
    relatedApplication,
    relatedInterview,
  });
};

// GET MY NOTIFICATIONS
export const getMyNotifications = async (userId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);

  const filter = { recipient: userId };

  if (query.unread === "true") {
    filter.isRead = false;
  } else if (query.unread === "false") {
    filter.isRead = true;
  }

  const skip = (page - 1) * limit;

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .populate("relatedJob", "title location employmentType")
      .populate("relatedApplication", "status")
      .populate("relatedInterview", "scheduledAt status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Notification.countDocuments(filter),
  ]);

  return {
    notifications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async (userId) => {
  return await Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
};

// MARK ONE NOTIFICATION AS READ
export const markNotificationAsRead = async (notificationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new Error("Invalid notification ID");
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient: userId,
    },
    {
      isRead: true,
      readAt: new Date(),
    },
    { new: true, runValidators: true }
  );

  if (!notification) {
    throw new Error("Notification not found");
  }

  return notification;
};

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    {
      recipient: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

// DELETE NOTIFICATION
export const deleteNotification = async (notificationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new Error("Invalid notification ID");
  }

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: userId,
  });

  if (!notification) {
    throw new Error("Notification not found");
  }

  return notification;
};