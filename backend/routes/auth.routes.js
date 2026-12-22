
import express from "express";
import { body, validationResult } from "express-validator";

import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Request validation middleware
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

// REGISTER
router.post(
  "/register",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Full name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must contain between 2 and 100 characters"),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address"),

    body("password")
      .isString()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters"),

    body("role")
      .optional()
      .isIn(["jobSeeker", "employer"])
      .withMessage("Role must be jobSeeker or employer"),
  ],
  validateRequest,
  register
);

// LOGIN
router.post(
  "/login",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address"),

    body("password")
      .notEmpty()
      .withMessage("Password is required"),
  ],
  validateRequest,
  login
);

// GET LOGGED-IN USER
router.get("/me", protect, getMe);

// LOGOUT
router.post("/logout", protect, logout);

export default router;
