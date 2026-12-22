
import mongoose from "mongoose";

import Interview from "../models/interview.model.js";
import Application from "../models/application.model.js";
import User from "../models/user.model.js";
import Company from "../models/company.model.js";

import { createNotification } from "./notification.service.js";

const ensureValidId = (id, label = "ID") => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error(`Invalid ${label}.`);
  }
};

const getUserId = (user) => user?._id || user?.id;

// NOTIFICATION HELPER
const notifySafely = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    console.error("Notification creation failed:", error.message);
  }
};

// ENSURE USER IS A COMPANY MEMBER
const ensureCompanyMember = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new Error("User account not found or inactive.");
  }

  if (!["employer", "recruiter"].includes(user.role)) {
    throw new Error("Only employers and recruiters can perform this action.");
  }

  if (!user.company) {
    throw new Error("Your account is not linked to a company.");
  }

  return user;
};

// POPULATE INTERVIEW DETAILS
const populateInterview = (query) =>
  query
    .populate("applicant", "name email phone")
    .populate("job", "title location employmentType")
    .populate("company", "name location")
    .populate("scheduledBy", "name email");

// SCHEDULE AN INTERVIEW
export const createInterview = async (userId, interviewData) => {
  const user = await ensureCompanyMember(userId);

  const {
    applicationId,
    title,
    description,
    scheduledAt,
    duration,
    interviewType,
    meetingLink,
    location,
  } = interviewData;

  ensureValidId(applicationId, "Application ID");

  const application = await Application.findById(applicationId)
    .populate("job", "title company")
    .populate("applicant", "_id");

  if (!application) {
    throw new Error("Job application not found.");
  }

  if (
    application.job.company.toString() !== user.company.toString()
  ) {
    throw new Error(
      "You cannot schedule an interview for another company's application."
    );
  }

  if (["rejected", "withdrawn"].includes(application.status)) {
    throw new Error("An interview cannot be scheduled for this application.");
  }

  const interviewDate = new Date(scheduledAt);

  if (Number.isNaN(interviewDate.getTime()) || interviewDate <= new Date()) {
    throw new Error("Interview date must be a valid future date.");
  }

  if (interviewType === "online" && !meetingLink) {
    throw new Error("A meeting link is required for an online interview.");
  }

  if (interviewType === "onsite" && !location) {
    throw new Error("A location is required for an onsite interview.");
  }

  const interview = await Interview.create({
    application: application._id,
    job: application.job._id,
    applicant: application.applicant._id,
    company: user.company,
    scheduledBy: userId,
    title,
    description,
    scheduledAt: interviewDate,
    duration,
    interviewType,
    meetingLink,
    location,
  });

  // NOTIFY THE JOB SEEKER
  await notifySafely({
    recipient: application.applicant._id,
    type: "interview_scheduled",
    title: "Interview Scheduled",
    message: `An interview has been scheduled for "${title}" on ${interviewDate.toLocaleString()}.`,
    relatedJob: application.job._id,
    relatedApplication: application._id,
    relatedInterview: interview._id,
  });

  return populateInterview(Interview.findById(interview._id));
};

// GET INTERVIEWS BELONGING TO THE LOGGED-IN JOB SEEKER
export const getMyInterviews = async (userId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const filter = { applicant: userId };

  if (query.status) {
    filter.status = query.status;
  }

  const [interviews, total] = await Promise.all([
    populateInterview(
      Interview.find(filter)
        .sort({ scheduledAt: 1 })
        .skip(skip)
        .limit(limit)
    ),

    Interview.countDocuments(filter),
  ]);

  return {
    interviews,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET INTERVIEWS BELONGING TO THE EMPLOYER'S COMPANY
export const getCompanyInterviews = async (userId, query = {}) => {
  const user = await ensureCompanyMember(userId);

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const filter = { company: user.company };

  if (query.status) {
    filter.status = query.status;
  }

  const [interviews, total] = await Promise.all([
    populateInterview(
      Interview.find(filter)
        .sort({ scheduledAt: 1 })
        .skip(skip)
        .limit(limit)
    ),

    Interview.countDocuments(filter),
  ]);

  return {
    interviews,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET ONE INTERVIEW
export const getInterviewById = async (interviewId, user) => {
  ensureValidId(interviewId, "Interview ID");

  const interview = await populateInterview(
    Interview.findById(interviewId)
  );

  if (!interview) {
    throw new Error("Interview not found.");
  }

  const userId = getUserId(user)?.toString();

  const isApplicant =
    interview.applicant._id.toString() === userId;

  const isCompanyMember =
    ["employer", "recruiter"].includes(user.role) &&
    user.company &&
    interview.company._id.toString() === user.company.toString();

  const isAdmin = user.role === "admin";

  if (!isApplicant && !isCompanyMember && !isAdmin) {
    throw new Error("You are not authorized to view this interview.");
  }

  return interview;
};

// RESCHEDULE OR UPDATE AN INTERVIEW
export const updateInterview = async (
  interviewId,
  userId,
  updates
) => {
  ensureValidId(interviewId, "Interview ID");

  const user = await ensureCompanyMember(userId);

  const interview = await Interview.findOne({
    _id: interviewId,
    company: user.company,
  });

  if (!interview) {
    throw new Error("Interview not found for your company.");
  }

  if (["completed", "cancelled"].includes(interview.status)) {
    throw new Error("This interview can no longer be updated.");
  }

  const allowedFields = [
    "title",
    "description",
    "scheduledAt",
    "duration",
    "interviewType",
    "meetingLink",
    "location",
    "interviewerNotes",
  ];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      interview[field] = updates[field];
    }
  }

  if (updates.scheduledAt !== undefined) {
    const newDate = new Date(updates.scheduledAt);

    if (Number.isNaN(newDate.getTime()) || newDate <= new Date()) {
      throw new Error("The new interview date must be in the future.");
    }

    interview.scheduledAt = newDate;
    interview.status = "rescheduled";
  }

  if (
    interview.interviewType === "online" &&
    !interview.meetingLink
  ) {
    throw new Error("A meeting link is required for an online interview.");
  }

  if (
    interview.interviewType === "onsite" &&
    !interview.location
  ) {
    throw new Error("A location is required for an onsite interview.");
  }

  await interview.save();

  // NOTIFY THE JOB SEEKER
  const notificationTitle =
    updates.scheduledAt !== undefined
      ? "Interview Rescheduled"
      : "Interview Details Updated";

  const notificationMessage =
    updates.scheduledAt !== undefined
      ? `Your interview has been rescheduled to ${interview.scheduledAt.toLocaleString()}.`
      : `The details for your interview "${interview.title}" have been updated.`;

  await notifySafely({
    recipient: interview.applicant,
    type: "interview_updated",
    title: notificationTitle,
    message: notificationMessage,
    relatedJob: interview.job,
    relatedApplication: interview.application,
    relatedInterview: interview._id,
  });

  return populateInterview(Interview.findById(interview._id));
};

// CANCEL AN INTERVIEW
export const cancelInterview = async (interviewId, user) => {
  ensureValidId(interviewId, "Interview ID");

  const userId = getUserId(user);

  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw new Error("Interview not found.");
  }

  const isApplicant =
    interview.applicant.toString() === userId.toString();

  const isCompanyMember =
    ["employer", "recruiter"].includes(user.role) &&
    user.company &&
    interview.company.toString() === user.company.toString();

  if (!isApplicant && !isCompanyMember) {
    throw new Error("You are not authorized to cancel this interview.");
  }

  if (["completed", "cancelled"].includes(interview.status)) {
    throw new Error("This interview cannot be cancelled.");
  }

  interview.status = "cancelled";
  await interview.save();

  // NOTIFY THE OTHER PARTICIPANT
  if (isApplicant) {
    const company = await Company.findById(interview.company)
      .select("employer");

    if (company?.employer) {
      await notifySafely({
        recipient: company.employer,
        type: "interview_cancelled",
        title: "Interview Cancelled",
        message: `The job seeker has cancelled the interview "${interview.title}".`,
        relatedJob: interview.job,
        relatedApplication: interview.application,
        relatedInterview: interview._id,
      });
    }
  } else {
    await notifySafely({
      recipient: interview.applicant,
      type: "interview_cancelled",
      title: "Interview Cancelled",
      message: `Your interview "${interview.title}" has been cancelled.`,
      relatedJob: interview.job,
      relatedApplication: interview.application,
      relatedInterview: interview._id,
    });
  }

  return populateInterview(Interview.findById(interview._id));
};

// MARK AN INTERVIEW AS COMPLETED
export const completeInterview = async (interviewId, userId, feedback) => {
  ensureValidId(interviewId, "Interview ID");

  const user = await ensureCompanyMember(userId);

  const interview = await Interview.findOne({
    _id: interviewId,
    company: user.company,
  });

  if (!interview) {
    throw new Error("Interview not found for your company.");
  }

  if (["completed", "cancelled"].includes(interview.status)) {
    throw new Error("This interview cannot be completed.");
  }

  interview.status = "completed";
  interview.feedback = feedback;

  await interview.save();

  return populateInterview(Interview.findById(interview._id));
};

