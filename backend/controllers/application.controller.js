
import {
  createApplication as createApplicationService,
  getMyApplications as getMyApplicationsService,
  getApplicationById as getApplicationByIdService,
  withdrawApplication as withdrawApplicationService,
  getCompanyApplications as getCompanyApplicationsService,
  updateApplicationStatus as updateApplicationStatusService,
} from "../services/application.service.js";

// SUBMIT APPLICATION
export const createApplication = async (req, res, next) => {
  try {
    const application = await createApplicationService(
      req.user._id || req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Job application submitted successfully.",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// GET MY APPLICATIONS
export const getMyApplications = async (req, res, next) => {
  try {
    const result = await getMyApplicationsService(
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

// GET APPLICATION BY ID
export const getApplicationById = async (req, res, next) => {
  try {
    const application = await getApplicationByIdService(
      req.params.applicationId,
      req.user
    );

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// WITHDRAW APPLICATION
export const withdrawApplication = async (req, res, next) => {
  try {
    const application = await withdrawApplicationService(
      req.params.applicationId,
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Application withdrawn successfully.",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// GET COMPANY APPLICATIONS
export const getCompanyApplications = async (req, res, next) => {
  try {
    const result = await getCompanyApplicationsService(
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

// UPDATE APPLICATION STATUS
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, employerNotes } = req.body;

    const application = await updateApplicationStatusService(
      req.params.applicationId,
      req.user._id || req.user.id,
      status,
      employerNotes
    );

    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};
