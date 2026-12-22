
import mongoose from "mongoose";

import Application from "../models/application.model.js";
import Job from "../models/job.model.js";
import User from "../models/user.model.js";
import Company from "../models/company.model.js";

import { createNotification } from "./notification.service.js";

const getUserId = (user) => user?._id || user?.id;

const ensureValidId = (id, label = "ID") => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error(`Invalid ${label}.`);
  }
};

// NOTIFICATION HELPER
const notifySafely = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    console.error("Notification creation failed:", error.message);
  }
};

// ENSURE USER IS A JOB SEEKER
const ensureJobSeeker = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new Error("User account not found or inactive.");
  }

  if (user.role !== "jobSeeker") {
    throw new Error("Only job seekers can perform this action.");
  }

  return user;
};

// ENSURE USER IS A COMPANY MEMBER
const getCompanyAccess = async (userId) => {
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

// APPLY FOR A JOB
export const createApplication = async (userId, applicationData) => {
  await ensureJobSeeker(userId);

  const { jobId, coverLetter, resumeUrl } = applicationData;

  ensureValidId(jobId, "Job ID");

  const job = await Job.findById(jobId);

  if (!job) {
    throw new Error("Job not found.");
  }

  if (job.status !== "open") {
    throw new Error("This job is not currently accepting applications.");
  }

  if (
    job.applicationDeadline &&
    new Date(job.applicationDeadline) < new Date()
  ) {
    throw new Error("The application deadline for this job has passed.");
  }

  const existingApplication = await Application.findOne({
    job: jobId,
    applicant: userId,
  });

  if (existingApplication) {
    throw new Error("You have already applied for this job.");
  }

  const application = await Application.create({
    job: jobId,
    applicant: userId,
    coverLetter,
    resumeUrl,
  });

  // NOTIFY THE COMPANY EMPLOYER
  try {
    const company = await Company.findById(job.company).select("employer");

    if (company?.employer) {
      await notifySafely({
        recipient: company.employer,
        type: "application_received",
        title: "New Job Application",
        message: `A job seeker has applied for your vacancy: ${job.title}.`,
        relatedJob: job._id,
        relatedApplication: application._id,
      });
    }
  } catch (error) {
    console.error("Employer notification lookup failed:", error.message);
  }

  return Application.findById(application._id)
    .populate("job", "title location employmentType company")
    .populate("applicant", "name email");
};

// GET THE LOGGED-IN JOB SEEKER'S APPLICATIONS
export const getMyApplications = async (userId, query = {}) => {
  await ensureJobSeeker(userId);

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const filter = { applicant: userId };

  if (query.status) {
    filter.status = query.status;
  }

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate({
        path: "job",
        select: "title location employmentType workplaceType salary company status",
        populate: {
          path: "company",
          select: "name logo location",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET ONE APPLICATION
export const getApplicationById = async (applicationId, user) => {
  ensureValidId(applicationId, "Application ID");

  const application = await Application.findById(applicationId)
    .populate({
      path: "job",
      populate: {
        path: "company",
        select: "name logo location",
      },
    })
    .populate("applicant", "name email phone")
    .populate("reviewedBy", "name email");

  if (!application) {
    throw new Error("Application not found.");
  }

  const userId = getUserId(user);

  const isApplicant =
    application.applicant._id.toString() === userId.toString();

  const isCompanyMember =
    ["employer", "recruiter"].includes(user.role) &&
    user.company &&
    application.job.company._id.toString() === user.company.toString();

  const isAdmin = user.role === "admin";

  if (!isApplicant && !isCompanyMember && !isAdmin) {
    throw new Error("You are not authorized to view this application.");
  }

  return application;
};

// WITHDRAW AN APPLICATION
export const withdrawApplication = async (applicationId, userId) => {
  ensureValidId(applicationId, "Application ID");

  await ensureJobSeeker(userId);

  const application = await Application.findOne({
    _id: applicationId,
    applicant: userId,
  });

  if (!application) {
    throw new Error("Application not found.");
  }

  if (["accepted", "rejected", "withdrawn"].includes(application.status)) {
    throw new Error(
      `An application with status "${application.status}" cannot be withdrawn.`
    );
  }

  application.status = "withdrawn";
  await application.save();

  return application;
};

// GET APPLICATIONS FOR JOBS BELONGING TO THE COMPANY
export const getCompanyApplications = async (userId, query = {}) => {
  const user = await getCompanyAccess(userId);

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const jobs = await Job.find({ company: user.company }).select("_id");
  const jobIds = jobs.map((job) => job._id);

  const filter = { job: { $in: jobIds } };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.jobId) {
    ensureValidId(query.jobId, "Job ID");

    if (!jobIds.some((id) => id.toString() === query.jobId)) {
      throw new Error("This job does not belong to your company.");
    }

    filter.job = query.jobId;
  }

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate("job", "title location employmentType")
      .populate("applicant", "name email phone headline skills")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// UPDATE APPLICATION STATUS
export const updateApplicationStatus = async (
  applicationId,
  userId,
  status,
  employerNotes
) => {
  ensureValidId(applicationId, "Application ID");

  const user = await getCompanyAccess(userId);

  const allowedStatuses = [
    "reviewing",
    "shortlisted",
    "rejected",
    "accepted",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid application status.");
  }

  const application = await Application.findById(applicationId).populate(
    "job",
    "company title"
  );

  if (!application) {
    throw new Error("Application not found.");
  }

  if (application.job.company.toString() !== user.company.toString()) {
    throw new Error("You cannot manage applications for another company.");
  }

  if (application.status === "withdrawn") {
    throw new Error("A withdrawn application cannot be updated.");
  }

  application.status = status;
  application.employerNotes = employerNotes;
  application.reviewedBy = userId;
  application.reviewedAt = new Date();

  await application.save();

  // NOTIFY THE JOB SEEKER
  const statusMessages = {
    reviewing: "Your application is now being reviewed.",
    shortlisted: "Congratulations! Your application has been shortlisted.",
    rejected: "Your application has been rejected.",
    accepted: "Congratulations! Your application has been accepted.",
  };

  await notifySafely({
    recipient: application.applicant,
    type: "application_status",
    title: "Application Status Updated",
    message: statusMessages[status],
    relatedJob: application.job._id,
    relatedApplication: application._id,
  });

  return Application.findById(application._id)
    .populate("job", "title location")
    .populate("applicant", "name email")
    .populate("reviewedBy", "name email");
};
