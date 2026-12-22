
import express from "express";

import {
  createApplication,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  getCompanyApplications,
  updateApplicationStatus,
} from "../controllers/application.controller.js";

import {
  validateApplication,
  validateApplicationStatus,
} from "../middleware/application.middleware.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All application routes require authentication.
router.use(protect);

// JOB SEEKER ROUTES
router.post(
  "/",
  authorizeRoles("jobSeeker"),
  validateApplication,
  createApplication
);

router.get(
  "/my-applications",
  authorizeRoles("jobSeeker"),
  getMyApplications
);

router.patch(
  "/:applicationId/withdraw",
  authorizeRoles("jobSeeker"),
  withdrawApplication
);

// EMPLOYER AND RECRUITER ROUTES
router.get(
  "/company",
  authorizeRoles("employer", "recruiter"),
  getCompanyApplications
);

router.patch(
  "/:applicationId/status",
  authorizeRoles("employer", "recruiter"),
  validateApplicationStatus,
  updateApplicationStatus
);

// A user can view an application only if authorized by the service.
router.get("/:applicationId", getApplicationById);

export default router;
