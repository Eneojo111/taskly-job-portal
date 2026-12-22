import * as jobService from "../services/job.service.js";

// CREATE JOB
export const createJob = async (req, res, next) => {
  try {
    const job = await jobService.createJob(
      req.user._id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL PUBLIC JOBS
export const getAllJobs = async (req, res, next) => {
  try {
    const result = await jobService.getAllJobs(req.query);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE PUBLIC JOB
export const getJobById = async (req, res, next) => {
  try {
    const job = await jobService.getJobById(req.params.jobId);

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE JOB
export const updateJob = async (req, res, next) => {
  try {
    const job = await jobService.updateJob(
      req.params.jobId,
      req.user._id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE EMPLOYER/RECRUITER JOB STATUS
export const updateJobStatus = async (req, res, next) => {
  try {
    const job = await jobService.updateJobStatus(
      req.params.jobId,
      req.user._id,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Job status updated successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// ARCHIVE EMPLOYER/RECRUITER JOB
export const archiveJob = async (req, res, next) => {
  try {
    const job = await jobService.archiveJob(
      req.params.jobId,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: "Job archived successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// GET COMPANY JOBS
export const getCompanyJobs = async (req, res, next) => {
  try {
    const result = await jobService.getCompanyJobs(
      req.params.companyId,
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

// GET JOBS FOR THE LOGGED-IN EMPLOYER OR RECRUITER
export const getMyJobs = async (req, res, next) => {
  try {
    const result = await jobService.getMyJobs(
      req.user._id,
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

// ADMIN: GET ALL JOBS
export const getAdminJobs = async (req, res, next) => {
  try {
    const result = await jobService.getAdminJobs(req.query);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE ANY JOB STATUS
export const updateAdminJobStatus = async (req, res, next) => {
  try {
    const job = await jobService.updateAdminJobStatus(
      req.params.jobId,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Job status updated successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: ARCHIVE ANY JOB
export const archiveAdminJob = async (req, res, next) => {
  try {
    const job = await jobService.archiveAdminJob(
      req.params.jobId
    );

    res.status(200).json({
      success: true,
      message: "Job archived successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

