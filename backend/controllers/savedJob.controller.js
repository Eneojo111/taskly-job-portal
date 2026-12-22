
import {
  saveJob as saveJobService,
  getMySavedJobs as getMySavedJobsService,
  getSavedJobById as getSavedJobByIdService,
  removeSavedJob as removeSavedJobService,
} from "../services/savedJob.service.js";

// SAVE JOB
export const saveJob = async (req, res, next) => {
  try {
    const savedJob = await saveJobService(
      req.user._id || req.user.id,
      req.body.jobId
    );

    res.status(201).json({
      success: true,
      message: "Job saved successfully.",
      data: savedJob,
    });
  } catch (error) {
    next(error);
  }
};

// GET MY SAVED JOBS
export const getMySavedJobs = async (req, res, next) => {
  try {
    const result = await getMySavedJobsService(
      req.user._id || req.user.id,
      req.query
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET ONE SAVED JOB
export const getSavedJobById = async (req, res, next) => {
  try {
    const savedJob = await getSavedJobByIdService(
      req.params.savedJobId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      data: savedJob,
    });
  } catch (error) {
    next(error);
  }
};

// REMOVE SAVED JOB
export const removeSavedJob = async (req, res, next) => {
  try {
    const savedJob = await removeSavedJobService(
      req.params.savedJobId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Saved job removed successfully.",
      data: savedJob,
    });
  } catch (error) {
    next(error);
  }
};
