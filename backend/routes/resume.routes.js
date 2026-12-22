
import express from "express";

import {
  createResume,
  getMyResumes,
  downloadResume,
  setDefaultResume,
  deleteResume,
} from "../controllers/resume.controller.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

import {
  uploadResume,
} from "../middleware/resume.middleware.js";

const router = express.Router();

// Authenticate the user.
router.use(protect);

// Only job seekers can manage resumes.
router.use(authorizeRoles("jobSeeker"));

// Upload resume.
router.post("/", uploadResume, createResume);

// View resumes.
router.get("/my-resumes", getMyResumes);

// Download resume.
router.get("/:resumeId/download", downloadResume);

// Set default resume.
router.patch("/:resumeId/default", setDefaultResume);

// Delete resume.
router.delete("/:resumeId", deleteResume);

export default router;



