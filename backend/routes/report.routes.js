import express from "express";

import {
  employerDashboard,
  adminDashboard,
  applicationTrends,
  createReport,
  getMyReports,
  getAdminReports,
  getAdminReportById,
  updateReportStatus,
} from "../controllers/report.controller.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

// EMPLOYER AND RECRUITER REPORTS
router.get(
  "/employer/dashboard",
  authorizeRoles("employer", "recruiter"),
  employerDashboard
);

router.get(
  "/employer/application-trends",
  authorizeRoles("employer", "recruiter"),
  applicationTrends
);

// USER REPORT SUBMISSION
router.post(
  "/",
  authorizeRoles("jobSeeker", "employer", "recruiter"),
  createReport
);

router.get(
  "/my-reports",
  authorizeRoles("jobSeeker", "employer", "recruiter"),
  getMyReports
);

// ADMIN ANALYTICS
router.get(
  "/admin/dashboard",
  authorizeRoles("admin"),
  adminDashboard
);

// ADMIN REPORT MANAGEMENT
router.get(
  "/admin",
  authorizeRoles("admin"),
  getAdminReports
);

router.get(
  "/admin/:reportId",
  authorizeRoles("admin"),
  getAdminReportById
);

router.patch(
  "/admin/:reportId/status",
  authorizeRoles("admin"),
  updateReportStatus
);

export default router;
