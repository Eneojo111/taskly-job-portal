import mongoose from "mongoose";

import User from "../models/user.model.js";
import Company from "../models/company.model.js";
import Job from "../models/job.model.js";
import Application from "../models/application.model.js";
import Interview from "../models/interview.model.js";
import Report from "../models/report.model.js";

// REPORT CONFIGURATION
const REPORT_STATUSES = [
  "pending",
  "underReview",
  "resolved",
  "dismissed",
];

const TARGET_MODELS = {
  user: User,
  job: Job,
  company: Company,
};

// HELPER: CHECK VALID MONGODB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// HELPER: GET SAFE TARGET DETAILS
const getTargetDetails = async (report) => {
  const Model = TARGET_MODELS[report.targetType];

  if (!Model) {
    return null;
  }

  let selectFields = "";

  if (report.targetType === "user") {
    selectFields = "name email role headline isActive";
  }

  if (report.targetType === "job") {
    selectFields = "title location status employmentType company";
  }

  if (report.targetType === "company") {
    selectFields = "name industry location isActive isVerified";
  }

  const target = await Model.findById(report.targetId)
    .select(selectFields)
    .populate(
      report.targetType === "job"
        ? { path: "company", select: "name" }
        : { path: "_id", select: "" }
    )
    .lean();

  return target;
};

// HELPER: ADD TARGET DETAILS TO REPORTS
const attachTargetDetails = async (reports) => {
  return Promise.all(
    reports.map(async (report) => {
      const item = report.toObject
        ? report.toObject()
        : { ...report };

      item.targetDetails = await getTargetDetails(item);

      return item;
    })
  );
};

// GET EMPLOYER DASHBOARD STATISTICS
export const getEmployerDashboard = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new Error("User account not found or inactive.");
  }

  if (!["employer", "recruiter"].includes(user.role)) {
    throw new Error(
      "Only employers and recruiters can access this report."
    );
  }

  if (!user.company) {
    throw new Error("Your account is not linked to a company.");
  }

  const companyId = user.company;

  const jobs = await Job.find({
    company: companyId,
  }).select("_id status");

  const jobIds = jobs.map((job) => job._id);

  const [
    totalJobs,
    openJobs,
    closedJobs,
    totalApplications,
    applicationStatuses,
    totalInterviews,
    interviewStatuses,
    jobPerformance,
  ] = await Promise.all([
    Job.countDocuments({
      company: companyId,
    }),

    Job.countDocuments({
      company: companyId,
      status: "open",
    }),

    Job.countDocuments({
      company: companyId,
      status: "closed",
    }),

    Application.countDocuments({
      job: { $in: jobIds },
    }),

    Application.aggregate([
      {
        $match: {
          job: { $in: jobIds },
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    Interview.countDocuments({
      company: companyId,
    }),

    Interview.aggregate([
      {
        $match: {
          company: companyId,
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    Application.aggregate([
      {
        $match: {
          job: { $in: jobIds },
        },
      },
      {
        $group: {
          _id: "$job",
          totalApplications: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "_id",
          foreignField: "_id",
          as: "job",
        },
      },
      {
        $unwind: "$job",
      },
      {
        $project: {
          _id: 0,
          jobId: "$job._id",
          title: "$job.title",
          totalApplications: 1,
        },
      },
      {
        $sort: {
          totalApplications: -1,
        },
      },
    ]),
  ]);

  const applicationStats = {
    pending: 0,
    reviewing: 0,
    shortlisted: 0,
    rejected: 0,
    accepted: 0,
    withdrawn: 0,
  };

  applicationStatuses.forEach((item) => {
    applicationStats[item._id] = item.count;
  });

  const interviewStats = {
    scheduled: 0,
    rescheduled: 0,
    completed: 0,
    cancelled: 0,
  };

  interviewStatuses.forEach((item) => {
    interviewStats[item._id] = item.count;
  });

  return {
    jobs: {
      total: totalJobs,
      open: openJobs,
      closed: closedJobs,
      other: totalJobs - openJobs - closedJobs,
    },

    applications: {
      total: totalApplications,
      byStatus: applicationStats,
    },

    interviews: {
      total: totalInterviews,
      byStatus: interviewStats,
    },

    jobPerformance,
  };
};

// GET ADMIN DASHBOARD STATISTICS
export const getAdminDashboard = async () => {
  const [
    totalUsers,
    totalJobSeekers,
    totalEmployers,
    totalRecruiters,
    totalAdmins,
    totalCompanies,
    totalJobs,
    openJobs,
    totalApplications,
    totalInterviews,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: "jobSeeker" }),
    User.countDocuments({ role: "employer" }),
    User.countDocuments({ role: "recruiter" }),
    User.countDocuments({ role: "admin" }),
    Company.countDocuments({}),
    Job.countDocuments({}),
    Job.countDocuments({ status: "open" }),
    Application.countDocuments({}),
    Interview.countDocuments({}),
  ]);

  return {
    users: {
      total: totalUsers,
      jobSeekers: totalJobSeekers,
      employers: totalEmployers,
      recruiters: totalRecruiters,
      admins: totalAdmins,
    },

    companies: {
      total: totalCompanies,
    },

    jobs: {
      total: totalJobs,
      open: openJobs,
    },

    applications: {
      total: totalApplications,
    },

    interviews: {
      total: totalInterviews,
    },
  };
};

// GET APPLICATION TRENDS FOR AN EMPLOYER
export const getApplicationTrends = async (userId) => {
  const user = await User.findById(userId);

  if (
    !user ||
    !user.isActive ||
    !["employer", "recruiter"].includes(user.role) ||
    !user.company
  ) {
    throw new Error(
      "You are not authorized to access this report."
    );
  }

  const jobs = await Job.find({
    company: user.company,
  }).select("_id");

  const jobIds = jobs.map((job) => job._id);

  const trends = await Application.aggregate([
    {
      $match: {
        job: { $in: jobIds },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        totalApplications: { $sum: 1 },
      },
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1,
      },
    },
  ]);

  return trends.map((item) => ({
    year: item._id.year,
    month: item._id.month,
    totalApplications: item.totalApplications,
  }));
};

// ==========================================
// REPORT MANAGEMENT
// ==========================================

// CREATE A NEW REPORT
export const createUserReport = async (userId, data) => {
  const {
    targetType,
    targetId,
    reason,
    description,
  } = data;

  if (!targetType || !targetId || !reason || !description) {
    throw new Error(
      "Target type, target ID, reason and description are required."
    );
  }

  if (!TARGET_MODELS[targetType]) {
    throw new Error(
      "Invalid report target. Choose a user, job or company."
    );
  }

  if (!isValidId(targetId)) {
    throw new Error("Invalid target ID.");
  }

  if (typeof reason !== "string" || !reason.trim()) {
    throw new Error("Please provide a valid report reason.");
  }

  if (
    typeof description !== "string" ||
    !description.trim()
  ) {
    throw new Error("Please describe the issue.");
  }

  if (reason.trim().length > 120) {
    throw new Error("Report reason cannot exceed 120 characters.");
  }

  if (description.trim().length > 3000) {
    throw new Error(
      "Report description cannot exceed 3000 characters."
    );
  }

  const reporter = await User.findById(userId);

  if (!reporter || !reporter.isActive) {
    throw new Error("Your account is unavailable.");
  }

  // Prevent users from reporting themselves.
  if (
    targetType === "user" &&
    String(targetId) === String(userId)
  ) {
    throw new Error("You cannot report your own account.");
  }

  // Verify that the reported item exists.
  const target = await TARGET_MODELS[targetType].findById(targetId);

  if (!target) {
    throw new Error("The item you are trying to report does not exist.");
  }

  const report = await Report.create({
    reporter: userId,
    targetType,
    targetId,
    reason: reason.trim(),
    description: description.trim(),
  });

  return Report.findById(report._id).populate(
    "reporter",
    "name email role"
  );
};

// GET REPORTS SUBMITTED BY A USER
export const getUserReports = async (userId, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    reporter: userId,
  };

  if (
    query.status &&
    query.status !== "all" &&
    REPORT_STATUSES.includes(query.status)
  ) {
    filter.status = query.status;
  }

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate("reporter", "name email role")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Report.countDocuments(filter),
  ]);

  return {
    reports: await attachTargetDetails(reports),

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET ALL REPORTS FOR ADMIN
export const getAllReports = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};

  if (
    query.status &&
    query.status !== "all"
  ) {
    if (!REPORT_STATUSES.includes(query.status)) {
      throw new Error("Invalid report status filter.");
    }

    filter.status = query.status;
  }

  if (
    query.targetType &&
    query.targetType !== "all"
  ) {
    if (!TARGET_MODELS[query.targetType]) {
      throw new Error("Invalid report target type.");
    }

    filter.targetType = query.targetType;
  }

  if (query.search && String(query.search).trim()) {
    const search = String(query.search).trim();

    const matchingUsers = await User.find({
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    }).select("_id");

    const reporterIds = matchingUsers.map((user) => user._id);

    filter.$or = [
      { reason: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { adminNotes: { $regex: search, $options: "i" } },
      { reporter: { $in: reporterIds } },
    ];
  }

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate("reporter", "name email role")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Report.countDocuments(filter),
  ]);

  const [pending, underReview, resolved, dismissed] =
    await Promise.all([
      Report.countDocuments({ status: "pending" }),
      Report.countDocuments({ status: "underReview" }),
      Report.countDocuments({ status: "resolved" }),
      Report.countDocuments({ status: "dismissed" }),
    ]);

  return {
    reports: await attachTargetDetails(reports),

    statistics: {
      total: pending + underReview + resolved + dismissed,
      pending,
      underReview,
      resolved,
      dismissed,
    },

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET A SINGLE REPORT FOR ADMIN
export const getReportById = async (reportId) => {
  if (!isValidId(reportId)) {
    throw new Error("Invalid report ID.");
  }

  const report = await Report.findById(reportId)
    .populate("reporter", "name email role")
    .populate("reviewedBy", "name email");

  if (!report) {
    throw new Error("Report not found.");
  }

  const result = report.toObject();

  result.targetDetails = await getTargetDetails(result);

  return result;
};

// UPDATE REPORT STATUS
export const changeReportStatus = async (
  reportId,
  adminId,
  data
) => {
  const { status, adminNotes } = data;

  if (!isValidId(reportId)) {
    throw new Error("Invalid report ID.");
  }

  if (!REPORT_STATUSES.includes(status)) {
    throw new Error("Invalid report status.");
  }

  if (
    adminNotes !== undefined &&
    (
      typeof adminNotes !== "string" ||
      adminNotes.length > 3000
    )
  ) {
    throw new Error("Admin notes must not exceed 3000 characters.");
  }

  const report = await Report.findById(reportId);

  if (!report) {
    throw new Error("Report not found.");
  }

  report.status = status;
  report.reviewedBy = adminId;
  report.reviewedAt = new Date();

  if (adminNotes !== undefined) {
    report.adminNotes = adminNotes.trim();
  }

  await report.save();

  return Report.findById(report._id)
    .populate("reporter", "name email role")
    .populate("reviewedBy", "name email");
};
