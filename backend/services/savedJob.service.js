import mongoose from "mongoose";

import SavedJob from "../models/savedJob.model.js";
import Job from "../models/job.model.js";
import User from "../models/user.model.js";

const ensureValidId = (id, label = "ID") => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error(`Invalid ${label}.`);
  }
};

const ensureJobSeeker = async (userId) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user || !user.isActive) {
    throw new Error("User account not found or inactive.");
  }

  if (user.role !== "jobSeeker") {
    throw new Error("Only job seekers can manage saved jobs.");
  }

  return user;
};

// SAVE A JOB
export const saveJob = async (userId, jobId) => {
  await ensureJobSeeker(userId);

  ensureValidId(jobId, "Job ID");

  const job = await Job.findById(jobId).select(
    "status applicationDeadline"
  );

  if (!job) {
    throw new Error("Job not found.");
  }

  if (job.status !== "open") {
    throw new Error("Only open jobs can be saved.");
  }

  if (
    job.applicationDeadline &&
    new Date(job.applicationDeadline) < new Date()
  ) {
    throw new Error("This job's application deadline has passed.");
  }

  const existingSavedJob = await SavedJob.findOne({
    user: userId,
    job: jobId,
  }).select("_id");

  if (existingSavedJob) {
    throw new Error("You have already saved this job.");
  }

  try {
    const savedJob = await SavedJob.create({
      user: userId,
      job: jobId,
    });

    return SavedJob.findById(savedJob._id).populate({
      path: "job",
      select:
        "title description location employmentType workplaceType salary company applicationDeadline",
      populate: {
        path: "company",
        select: "name logo location",
      },
    });
  } catch (error) {
    // Handles simultaneous duplicate save requests.
    if (error.code === 11000) {
      throw new Error("You have already saved this job.");
    }

    throw error;
  }
};

// GET ALL SAVED JOBS
export const getMySavedJobs = async (userId, query = {}) => {
  await ensureJobSeeker(userId);

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const [savedJobs, total] = await Promise.all([
    SavedJob.find({ user: userId })
      .populate({
        path: "job",
        select:
          "title description location employmentType workplaceType experienceLevel salary company applicationDeadline status",
        populate: {
          path: "company",
          select: "name logo location",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    SavedJob.countDocuments({ user: userId }),
  ]);

  return {
    savedJobs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET ONE SAVED JOB
export const getSavedJobById = async (savedJobId, userId) => {
  ensureValidId(savedJobId, "Saved job ID");

  await ensureJobSeeker(userId);

  const savedJob = await SavedJob.findOne({
    _id: savedJobId,
    user: userId,
  }).populate({
    path: "job",
    populate: {
      path: "company",
      select: "name logo location",
    },
  });

  if (!savedJob) {
    throw new Error("Saved job not found.");
  }

  return savedJob;
};

// REMOVE A SAVED JOB
export const removeSavedJob = async (savedJobId, userId) => {
  ensureValidId(savedJobId, "Saved job ID");

  await ensureJobSeeker(userId);

  const savedJob = await SavedJob.findOneAndDelete({
    _id: savedJobId,
    user: userId,
  });

  if (!savedJob) {
    throw new Error("Saved job not found.");
  }

  return savedJob;
};
