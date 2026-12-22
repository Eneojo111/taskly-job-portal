import mongoose from "mongoose";
import Company from "../models/company.model.js";
import User from "../models/user.model.js";

// CREATE COMPANY
export const createCompany = async (employerId, companyData) => {
  const employer = await User.findById(employerId);

  if (!employer || !employer.isActive) {
    const error = new Error("Employer account not found or inactive");
    error.statusCode = 404;
    throw error;
  }

  if (employer.role !== "employer") {
    const error = new Error("Only employers can create company profiles");
    error.statusCode = 403;
    throw error;
  }

  if (employer.company) {
    const error = new Error("You already have a registered company");
    error.statusCode = 409;
    throw error;
  }

  const company = await Company.create({
    ...companyData,
    employer: employerId,
  });

  employer.company = company._id;
  await employer.save();

  return company;
};

// GET COMPANY PROFILE
export const getCompanyProfile = async (employerId) => {
  const employer = await User.findById(employerId);

  if (!employer || !employer.company) {
    const error = new Error("Company profile not found");
    error.statusCode = 404;
    throw error;
  }

  const company = await Company.findOne({
    _id: employer.company,
    isActive: true,
  }).populate("employer", "name email");

  if (!company) {
    const error = new Error("Company profile not found");
    error.statusCode = 404;
    throw error;
  }

  return company;
};

// UPDATE COMPANY
export const updateCompany = async (employerId, updates) => {
  const employer = await User.findById(employerId);

  if (!employer || !employer.company) {
    const error = new Error("Company profile not found");
    error.statusCode = 404;
    throw error;
  }

  const allowedFields = [
    "name",
    "description",
    "industry",
    "website",
    "email",
    "phone",
    "location",
  ];

  const filteredUpdates = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      filteredUpdates[field] = updates[field];
    }
  }

  const company = await Company.findOneAndUpdate(
    {
      _id: employer.company,
      employer: employerId,
      isActive: true,
    },
    filteredUpdates,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!company) {
    const error = new Error("Company not found or update not permitted");
    error.statusCode = 404;
    throw error;
  }

  return company;
};

// GET COMPANY EMPLOYEES
export const getCompanyEmployees = async (employerId) => {
  const employer = await User.findById(employerId);

  if (!employer || !employer.company) {
    const error = new Error("Company profile not found");
    error.statusCode = 404;
    throw error;
  }

  const employees = await User.find({
    company: employer.company,
    role: "recruiter",
    isActive: true,
  }).select("name email phone role createdAt");

  return employees;
};

// ASSIGN RECRUITER
export const assignRecruiter = async (employerId, email) => {
  const employer = await User.findById(employerId);

  if (!employer || !employer.company) {
    const error = new Error("Create your company profile first");
    error.statusCode = 400;
    throw error;
  }

  const recruiter = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (!recruiter || !recruiter.isActive) {
    const error = new Error("Active user account not found");
    error.statusCode = 404;
    throw error;
  }

  if (recruiter.role !== "jobSeeker" || recruiter.company) {
    const error = new Error(
      "Only an unassigned job seeker can be assigned as a recruiter"
    );
    error.statusCode = 409;
    throw error;
  }

  recruiter.role = "recruiter";
  recruiter.company = employer.company;
  recruiter.createdBy = employerId;

  await recruiter.save();

  return recruiter;
};

// REMOVE RECRUITER
export const removeRecruiter = async (employerId, recruiterId) => {
  const employer = await User.findById(employerId);

  if (!employer || !employer.company) {
    const error = new Error("Company profile not found");
    error.statusCode = 404;
    throw error;
  }

  const recruiter = await User.findOne({
    _id: recruiterId,
    company: employer.company,
    role: "recruiter",
  });

  if (!recruiter) {
    const error = new Error("Recruiter not found in your company");
    error.statusCode = 404;
    throw error;
  }

  recruiter.role = "jobSeeker";
  recruiter.company = null;
  recruiter.createdBy = null;

  await recruiter.save();

  return recruiter;
};

// ADMIN: GET ALL COMPANIES
export const getAdminCompanies = async (query = {}) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 10, 1),
    50
  );

  const filter = {};

  const search = query.search?.trim();

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedSearch, "i");

    filter.$or = [
      { name: searchRegex },
      { industry: searchRegex },
      { location: searchRegex },
      { email: searchRegex },
    ];
  }

  if (query.status === "active") {
    filter.isActive = true;
  } else if (query.status === "inactive") {
    filter.isActive = false;
  }

  if (query.verification === "verified") {
    filter.isVerified = true;
  } else if (query.verification === "unverified") {
    filter.isVerified = false;
  }

  const sort = query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

  const skip = (page - 1) * limit;

  const [companies, totalCompanies] = await Promise.all([
    Company.find(filter)
      .populate("employer", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Company.countDocuments(filter),
  ]);

  return {
    companies,
    pagination: {
      totalCompanies,
      currentPage: page,
      totalPages: Math.ceil(totalCompanies / limit),
      limit,
    },
  };
};

// ADMIN: ACTIVATE OR DEACTIVATE COMPANY
export const updateAdminCompanyStatus = async (companyId, isActive) => {
  if (!mongoose.isValidObjectId(companyId)) {
    const error = new Error("Invalid company ID");
    error.statusCode = 400;
    throw error;
  }

  if (typeof isActive !== "boolean") {
    const error = new Error("Company status must be true or false");
    error.statusCode = 400;
    throw error;
  }

  const company = await Company.findByIdAndUpdate(
    companyId,
    { isActive },
    {
      new: true,
      runValidators: true,
    }
  ).populate("employer", "name email");

  if (!company) {
    const error = new Error("Company not found");
    error.statusCode = 404;
    throw error;
  }

  return company;
};

// ADMIN: VERIFY OR UNVERIFY COMPANY
export const updateAdminCompanyVerification = async (
  companyId,
  isVerified
) => {
  if (!mongoose.isValidObjectId(companyId)) {
    const error = new Error("Invalid company ID");
    error.statusCode = 400;
    throw error;
  }

  if (typeof isVerified !== "boolean") {
    const error = new Error("Verification status must be true or false");
    error.statusCode = 400;
    throw error;
  }

  const company = await Company.findByIdAndUpdate(
    companyId,
    { isVerified },
    {
      new: true,
      runValidators: true,
    }
  ).populate("employer", "name email");

  if (!company) {
    const error = new Error("Company not found");
    error.statusCode = 404;
    throw error;
  }

  return company;
};