import express from "express";
import { body, validationResult } from "express-validator";

import {
  registerCompany,
  getMyCompany,
  editCompany,
  getEmployees,
  addRecruiter,
  deleteRecruiter,
  getCompaniesForAdmin,
  changeAdminCompanyStatus,
  changeAdminCompanyVerification,
} from "../controllers/company.controller.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// ==========================================
// ADMIN COMPANY MANAGEMENT
// ==========================================

// GET ALL COMPANIES
router.get(
  "/admin/companies",
  authorizeRoles("admin"),
  getCompaniesForAdmin
);

// ACTIVATE OR DEACTIVATE COMPANY
router.patch(
  "/admin/:companyId/status",
  authorizeRoles("admin"),
  [
    body("isActive")
      .isBoolean()
      .withMessage("isActive must be true or false."),
  ],
  validateRequest,
  changeAdminCompanyStatus
);

// VERIFY OR UNVERIFY COMPANY
router.patch(
  "/admin/:companyId/verification",
  authorizeRoles("admin"),
  [
    body("isVerified")
      .isBoolean()
      .withMessage("isVerified must be true or false."),
  ],
  validateRequest,
  changeAdminCompanyVerification
);

// ==========================================
// EMPLOYER COMPANY MANAGEMENT
// ==========================================

// CREATE COMPANY
router.post(
  "/",
  authorizeRoles("employer"),
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Company name is required.")
      .isLength({ max: 150 })
      .withMessage("Company name cannot exceed 150 characters."),

    body("description")
      .trim()
      .notEmpty()
      .withMessage("Company description is required.")
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters."),

    body("industry")
      .trim()
      .notEmpty()
      .withMessage("Industry is required."),

    body("email")
      .trim()
      .notEmpty()
      .withMessage("Company email is required.")
      .isEmail()
      .withMessage("Provide a valid company email."),

    body("location")
      .trim()
      .notEmpty()
      .withMessage("Company location is required."),
  ],
  validateRequest,
  registerCompany
);

// GET MY COMPANY PROFILE
router.get(
  "/profile",
  authorizeRoles("employer"),
  getMyCompany
);

// UPDATE MY COMPANY PROFILE
router.patch(
  "/profile",
  authorizeRoles("employer"),
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 150 })
      .withMessage("Company name must contain between 2 and 150 characters."),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Description cannot exceed 2000 characters."),

    body("industry")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Industry cannot be empty."),

    body("website")
      .optional()
      .trim()
      .custom((value) => {
        if (!value) return true;

        try {
          new URL(value);
          return true;
        } catch {
          throw new Error("Provide a valid company website URL.");
        }
      }),

    body("email")
      .optional()
      .trim()
      .isEmail()
      .withMessage("Provide a valid company email."),

    body("phone")
      .optional()
      .isString()
      .withMessage("Phone must be a string."),

    body("location")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Location cannot be empty."),
  ],
  validateRequest,
  editCompany
);

// GET COMPANY EMPLOYEES
router.get(
  "/employees",
  authorizeRoles("employer"),
  getEmployees
);

// ASSIGN RECRUITER
router.post(
  "/recruiters",
  authorizeRoles("employer"),
  [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Recruiter email is required.")
      .isEmail()
      .withMessage("Provide a valid email address."),
  ],
  validateRequest,
  addRecruiter
);

// REMOVE RECRUITER
router.delete(
  "/recruiters/:recruiterId",
  authorizeRoles("employer"),
  deleteRecruiter
);

export default router;