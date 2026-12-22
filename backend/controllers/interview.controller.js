
import {
  createInterview as createInterviewService,
  getMyInterviews as getMyInterviewsService,
  getCompanyInterviews as getCompanyInterviewsService,
  getInterviewById as getInterviewByIdService,
  updateInterview as updateInterviewService,
  cancelInterview as cancelInterviewService,
  completeInterview as completeInterviewService,
} from "../services/interview.service.js";

// SCHEDULE INTERVIEW
export const createInterview = async (req, res, next) => {
  try {
    const interview = await createInterviewService(
      req.user._id || req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Interview scheduled successfully.",
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// GET JOB SEEKER INTERVIEWS
export const getMyInterviews = async (req, res, next) => {
  try {
    const result = await getMyInterviewsService(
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

// GET COMPANY INTERVIEWS
export const getCompanyInterviews = async (req, res, next) => {
  try {
    const result = await getCompanyInterviewsService(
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

// GET INTERVIEW BY ID
export const getInterviewById = async (req, res, next) => {
  try {
    const interview = await getInterviewByIdService(
      req.params.interviewId,
      req.user
    );

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE OR RESCHEDULE INTERVIEW
export const updateInterview = async (req, res, next) => {
  try {
    const interview = await updateInterviewService(
      req.params.interviewId,
      req.user._id || req.user.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Interview updated successfully.",
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// CANCEL INTERVIEW
export const cancelInterview = async (req, res, next) => {
  try {
    const interview = await cancelInterviewService(
      req.params.interviewId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Interview cancelled successfully.",
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// COMPLETE INTERVIEW
export const completeInterview = async (req, res, next) => {
  try {
    const interview = await completeInterviewService(
      req.params.interviewId,
      req.user._id || req.user.id,
      req.body.feedback
    );

    res.status(200).json({
      success: true,
      message: "Interview marked as completed.",
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};
