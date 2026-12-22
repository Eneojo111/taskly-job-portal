import {
  getEmployerDashboard,
  getAdminDashboard,
  getApplicationTrends,
  createUserReport,
  getUserReports,
  getAllReports,
  getReportById,
  changeReportStatus,
} from "../services/report.service.js";

// EMPLOYER DASHBOARD
export const employerDashboard = async (req, res, next) => {
  try {
    const report = await getEmployerDashboard(
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN DASHBOARD
export const adminDashboard = async (req, res, next) => {
  try {
    const report = await getAdminDashboard();

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// APPLICATION TRENDS
export const applicationTrends = async (req, res, next) => {
  try {
    const trends = await getApplicationTrends(
      req.user._id || req.user.id
    );

    res.status(200).json({
      success: true,
      trends,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE A REPORT
export const createReport = async (req, res, next) => {
  try {
    const report = await createUserReport(
      req.user._id || req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      report,
    });
  } catch (error) {
    next(error);
  }
};

// GET REPORTS SUBMITTED BY CURRENT USER
export const getMyReports = async (req, res, next) => {
  try {
    const result = await getUserReports(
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

// GET ALL REPORTS (ADMIN)
export const getAdminReports = async (req, res, next) => {
  try {
    const result = await getAllReports(req.query);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE REPORT (ADMIN)
export const getAdminReportById = async (req, res, next) => {
  try {
    const report = await getReportById(req.params.reportId);

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE REPORT STATUS (ADMIN)
export const updateReportStatus = async (req, res, next) => {
  try {
    const report = await changeReportStatus(
      req.params.reportId,
      req.user._id || req.user.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Report status updated successfully.",
      report,
    });
  } catch (error) {
    next(error);
  }
};
