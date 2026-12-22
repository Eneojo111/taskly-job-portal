import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

import {
  validateJobCreation,
  validateJobUpdate,
} from "../middleware/job.middleware.js";

import {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  updateJobStatus,
  archiveJob,
  getCompanyJobs,
  getMyJobs,
  getAdminJobs,
  updateAdminJobStatus,
  archiveAdminJob,
} from "../controllers/job.controller.js";

const router = express.Router();

// PUBLIC ROUTES

router.get("/", getAllJobs);

router.get("/company/:companyId", getCompanyJobs);

// ADMIN ROUTES

router.get(
  "/admin/jobs",
  protect,
  authorizeRoles("admin"),
  getAdminJobs
);

router.patch(
  "/admin/:jobId/status",
  protect,
  authorizeRoles("admin"),
  updateAdminJobStatus
);

router.delete(
  "/admin/:jobId",
  protect,
  authorizeRoles("admin"),
  archiveAdminJob
);

// EMPLOYER AND RECRUITER ROUTES

router.get(
  "/my-jobs",
  protect,
  authorizeRoles("employer", "recruiter"),
  getMyJobs
);

router.post(
  "/",
  protect,
  authorizeRoles("employer", "recruiter"),
  validateJobCreation,
  createJob
);

router.patch(
  "/:jobId",
  protect,
  authorizeRoles("employer", "recruiter"),
  validateJobUpdate,
  updateJob
);

router.patch(
  "/:jobId/status",
  protect,
  authorizeRoles("employer", "recruiter"),
  updateJobStatus
);

router.delete(
  "/:jobId",
  protect,
  authorizeRoles("employer", "recruiter"),
  archiveJob
);

// PUBLIC SINGLE-JOB ROUTE

router.get("/:jobId", getJobById);

export default router;