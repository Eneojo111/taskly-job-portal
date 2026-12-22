import express from "express";
import {
  body,
  param,
  query,
  validationResult,
} from "express-validator";

import {
  getProfile,
  updateProfile,
  changePassword,
  deactivateAccount,
  getAdminUsers,
  updateAdminUserStatus,
  updateAdminUserRole,
} from "../controllers/user.controller.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

router.use(protect);

// GET MY PROFILE
router.get("/profile", getProfile);

// UPDATE MY PROFILE
router.patch(
  "/profile",
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must contain between 2 and 100 characters"),

    body("phone")
      .optional()
      .isString()
      .withMessage("Phone must be a string"),

    body("headline")
      .optional()
      .isString()
      .isLength({ max: 150 })
      .withMessage("Headline cannot exceed 150 characters"),

    body("bio")
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage("Bio cannot exceed 1000 characters"),

    body("location")
      .optional()
      .isString(),

    body("skills")
      .optional()
      .isArray()
      .withMessage("Skills must be an array"),

    body("experience")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Experience cannot be negative"),
  ],
  validateRequest,
  updateProfile
);

// CHANGE PASSWORD
router.patch(
  "/change-password",
  [
    body("currentPassword")
      .notEmpty()
      .withMessage("Current password is required"),

    body("newPassword")
      .isString()
      .isLength({ min: 8 })
      .withMessage("New password must contain at least 8 characters"),
  ],
  validateRequest,
  changePassword
);

// DEACTIVATE ACCOUNT
router.patch(
  "/deactivate",
  [
    body("password")
      .notEmpty()
      .withMessage("Password is required to deactivate your account"),
  ],
  validateRequest,
  deactivateAccount
);

// ========================================
// ADMIN USER MANAGEMENT
// ========================================

// GET ALL USERS
router.get(
  "/admin/users",
  authorizeRoles("admin"),
  [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),

    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),

    query("role")
      .optional()
      .isIn(["all", "jobSeeker", "employer", "recruiter", "admin"])
      .withMessage("Invalid role filter"),

    query("status")
      .optional()
      .isIn(["all", "active", "inactive"])
      .withMessage("Invalid account status filter"),

    query("search")
      .optional()
      .isString()
      .trim()
      .isLength({ max: 100 })
      .withMessage("Search cannot exceed 100 characters"),
  ],
  validateRequest,
  getAdminUsers
);

// ACTIVATE OR DEACTIVATE USER
router.patch(
  "/admin/users/:userId/status",
  authorizeRoles("admin"),
  [
    param("userId")
      .isMongoId()
      .withMessage("Invalid user ID"),

    body("isActive")
      .isBoolean()
      .withMessage("isActive must be true or false")
      .toBoolean(),
  ],
  validateRequest,
  updateAdminUserStatus
);

// CHANGE USER ROLE
router.patch(
  "/admin/users/:userId/role",
  authorizeRoles("admin"),
  [
    param("userId")
      .isMongoId()
      .withMessage("Invalid user ID"),

    body("role")
      .isIn(["jobSeeker", "employer", "recruiter", "admin"])
      .withMessage("Invalid user role"),
  ],
  validateRequest,
  updateAdminUserRole
);

export default router;
