
import {
  getMyNotifications as getNotificationsService,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/notification.service.js";

// GET MY NOTIFICATIONS
export const getMyNotifications = async (req, res, next) => {
  try {
    const result = await getNotificationsService(
      req.user._id || req.user.id,
      req.query
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET UNREAD COUNT
export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await getUnreadNotificationCount(
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      unreadCount: count,
    });
  } catch (error) {
    next(error);
  }
};

// MARK ONE AS READ
export const markAsRead = async (req, res, next) => {
  try {
    const notification = await markNotificationAsRead(
      req.params.notificationId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// MARK ALL AS READ
export const markAllAsRead = async (req, res, next) => {
  try {
    const result = await markAllNotificationsAsRead(
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE NOTIFICATION
export const removeNotification = async (req, res, next) => {
  try {
    await deleteNotification(
      req.params.notificationId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};