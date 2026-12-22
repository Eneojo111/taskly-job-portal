
import express from "express";

import {
  createInterview,
  getMyInterviews,
  getCompanyInterviews,
  getInterviewById,
  updateInterview,
  cancelInterview,
  completeInterview,
} from "../controllers/interview.controller.js";

import {
  validateInterviewCreation,
  validateInterviewUpdate,
  validateInterviewFeedback,
} from "../middleware/interview.middleware.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

// JOB SEEKER ROUTES
router.get(
  "/my-interviews",
  authorizeRoles("jobSeeker"),
  getMyInterviews
);

// EMPLOYER AND RECRUITER ROUTES
router.get(
  "/company",
  authorizeRoles("employer", "recruiter"),
  getCompanyInterviews
);

router.post(
  "/",
  authorizeRoles("employer", "recruiter"),
  validateInterviewCreation,
  createInterview
);

router.patch(
  "/:interviewId",
  authorizeRoles("employer", "recruiter"),
  validateInterviewUpdate,
  updateInterview
);

router.patch(
  "/:interviewId/complete",
  authorizeRoles("employer", "recruiter"),
  validateInterviewFeedback,
  completeInterview
);

// EMPLOYERS, RECRUITERS AND JOB SEEKERS CAN CANCEL
// The service checks whether the user is an actual participant.
router.patch(
  "/:interviewId/cancel",
  authorizeRoles("jobSeeker", "employer", "recruiter"),
  cancelInterview
);

// AUTHORIZED PARTICIPANTS CAN VIEW INTERVIEW DETAILS
router.get("/:interviewId", getInterviewById);

export default router;
