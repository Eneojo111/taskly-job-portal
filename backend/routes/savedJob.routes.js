
import express from "express";

import {
  saveJob,
  getMySavedJobs,
  getSavedJobById,
  removeSavedJob,
} from "../controllers/savedJob.controller.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("jobSeeker"));

// Save a job
router.post("/", saveJob);

// View all saved jobs
router.get("/my-saved-jobs", getMySavedJobs);

// View one saved job
router.get("/:savedJobId", getSavedJobById);

// Remove a saved job
router.delete("/:savedJobId", removeSavedJob);

export default router;
