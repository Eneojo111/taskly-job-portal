import mongoose from "mongoose";
import Job from "../models/job.model.js";
import User from "../models/user.model.js";
import Company from "../models/company.model.js";

const validateCompanyAccess = async (userId) => {
  const user = await User.findById(userId).select(
    "role company isActive"
  );

  if (!user || !user.isActive) {
    throw new Error("User account not found or inactive");
  }

  if (!["employer", "recruiter"].includes(user.role)) {
    throw new Error("You are not authorized to manage jobs");
  }

  if (!user.company) {
    throw new Error("You must belong to a company first");
  }

  return user;
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// CREATE JOB
export const createJob = async (userId, jobData) => {
  const user = await validateCompanyAccess(userId);

  const { salary, ...data } = jobData;

  if (
    salary?.min != null &&
    salary?.max != null &&
    salary.min > salary.max
  ) {
    throw new Error("Minimum salary cannot exceed maximum salary");
  }

  if (
    data.applicationDeadline &&
    new Date(data.applicationDeadline) <= new Date()
  ) {
    throw new Error("Application deadline must be in the future");
  }

  const job = await Job.create({
    ...data,
    salary,
    company: user.company,
    postedBy: user._id,
  });

  return job;
};

// GET ALL PUBLIC JOBS
export const getAllJobs = async (query) => {
  const {
    search,
    location,
    category,
    employmentType,
    workplaceType,
    experienceLevel,
    minSalary,
    maxSalary,
    company,
    page = 1,
    limit = 10,
    sort = "newest",
  } = query;

  const filter = {
    status: "open",
    $or: [
      { applicationDeadline: null },
      { applicationDeadline: { $gt: new Date() } },
    ],
  };

  if (search) {
    filter.$text = { $search: search };
  }

  if (location) {
    filter.location = {
      $regex: escapeRegex(location),
      $options: "i",
    };
  }

  if (category) {
    filter.category = {
      $regex: escapeRegex(category),
      $options: "i",
    };
  }

  if (employmentType) {
    filter.employmentType = employmentType;
  }

  if (workplaceType) {
    filter.workplaceType = workplaceType;
  }

  if (experienceLevel) {
    filter.experienceLevel = experienceLevel;
  }

  if (company) {
    if (!mongoose.isValidObjectId(company)) {
      throw new Error("Invalid company ID");
    }

    filter.company = company;
  }

  if (minSalary || maxSalary) {
    if (minSalary !== undefined) {
      filter["salary.min"] = {
        $gte: Number(minSalary),
      };
    }

    if (maxSalary !== undefined) {
      filter["salary.max"] = {
        $lte: Number(maxSalary),
      };
    }
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.min(
    50,
    Math.max(1, Number(limit) || 10)
  );

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    salaryHigh: { "salary.max": -1 },
    salaryLow: { "salary.min": 1 },
  };

  const sortBy = sortOptions[sort] || sortOptions.newest;
  const skip = (pageNumber - 1) * limitNumber;

  const [jobs, totalJobs] = await Promise.all([
    Job.find(filter)
      .populate("company", "name logo industry location")
      .populate("postedBy", "name")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNumber),

    Job.countDocuments(filter),
  ]);

  return {
    jobs,
    pagination: {
      totalJobs,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalJobs / limitNumber),
      limit: limitNumber,
    },
  };
};

// GET SINGLE PUBLIC JOB
export const getJobById = async (jobId) => {
  if (!mongoose.isValidObjectId(jobId)) {
    throw new Error("Invalid job ID");
  }

  const job = await Job.findOne({
    _id: jobId,
    status: "open",
    $or: [
      { applicationDeadline: null },
      { applicationDeadline: { $gt: new Date() } },
    ],
  })
    .populate("company", "name logo industry location website")
    .populate("postedBy", "name");

  if (!job) {
    throw new Error("Job not found or no longer available");
  }

  return job;
};

// UPDATE JOB
export const updateJob = async (jobId, userId, updates) => {
  const user = await validateCompanyAccess(userId);

  if (!mongoose.isValidObjectId(jobId)) {
    throw new Error("Invalid job ID");
  }

  const allowedFields = [
    "title",
    "description",
    "responsibilities",
    "requirements",
    "qualifications",
    "category",
    "industry",
    "location",
    "workplaceType",
    "employmentType",
    "experienceLevel",
    "salary",
    "skills",
    "vacancies",
    "applicationDeadline",
  ];

  const filteredUpdates = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      filteredUpdates[field] = updates[field];
    }
  }

  if (
    filteredUpdates.salary?.min != null &&
    filteredUpdates.salary?.max != null &&
    filteredUpdates.salary.min > filteredUpdates.salary.max
  ) {
    throw new Error("Minimum salary cannot exceed maximum salary");
  }

  if (
    filteredUpdates.applicationDeadline &&
    new Date(filteredUpdates.applicationDeadline) <= new Date()
  ) {
    throw new Error("Application deadline must be in the future");
  }

  const job = await Job.findOneAndUpdate(
    {
      _id: jobId,
      company: user.company,
    },
    filteredUpdates,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!job) {
    throw new Error("Job not found or you cannot manage this job");
  }

  return job;
};

// CHANGE EMPLOYER/RECRUITER JOB STATUS
export const updateJobStatus = async (
  jobId,
  userId,
  status
) => {
  const user = await validateCompanyAccess(userId);

  const allowedStatuses = [
    "draft",
    "open",
    "closed",
    "archived",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid job status");
  }

  if (!mongoose.isValidObjectId(jobId)) {
    throw new Error("Invalid job ID");
  }

  if (status === "open") {
    const job = await Job.findOne({
      _id: jobId,
      company: user.company,
    });

    if (!job) {
      throw new Error("Job not found or you cannot manage this job");
    }

    if (
      job.applicationDeadline &&
      job.applicationDeadline <= new Date()
    ) {
      throw new Error(
        "Cannot publish a job with an expired deadline"
      );
    }
  }

  const updatedJob = await Job.findOneAndUpdate(
    {
      _id: jobId,
      company: user.company,
    },
    { status },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedJob) {
    throw new Error("Job not found or you cannot manage this job");
  }

  return updatedJob;
};

// ARCHIVE EMPLOYER/RECRUITER JOB
export const archiveJob = async (jobId, userId) => {
  return await updateJobStatus(jobId, userId, "archived");
};

// GET JOBS BELONGING TO A COMPANY
export const getCompanyJobs = async (companyId, query) => {
  if (!mongoose.isValidObjectId(companyId)) {
    throw new Error("Invalid company ID");
  }

  return await getAllJobs({
    ...query,
    company: companyId,
  });
};

// GET JOBS BELONGING TO THE LOGGED-IN EMPLOYER OR RECRUITER
export const getMyJobs = async (userId, query) => {
  const user = await validateCompanyAccess(userId);

  const {
    search,
    status,
    page = 1,
    limit = 10,
    sort = "newest",
  } = query;

  const filter = {
    company: user.company,
  };

  if (search) {
    filter.title = {
      $regex: escapeRegex(search),
      $options: "i",
    };
  }

  if (status) {
    const allowedStatuses = [
      "draft",
      "open",
      "closed",
      "archived",
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid job status");
    }

    filter.status = status;
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.min(
    50,
    Math.max(1, Number(limit) || 10)
  );

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
  };

  const sortBy = sortOptions[sort] || sortOptions.newest;
  const skip = (pageNumber - 1) * limitNumber;

  const [jobs, totalJobs] = await Promise.all([
    Job.find(filter)
      .populate("company", "name logo industry location")
      .populate("postedBy", "name")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNumber),

    Job.countDocuments(filter),
  ]);

  return {
    jobs,
    pagination: {
      totalJobs,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalJobs / limitNumber),
      limit: limitNumber,
    },
  };
};

// ADMIN: GET ALL JOBS, INCLUDING DRAFTS, CLOSED AND ARCHIVED
export const getAdminJobs = async (query) => {
  const {
    search,
    status,
    employmentType,
    workplaceType,
    page = 1,
    limit = 10,
    sort = "newest",
  } = query;

  const filter = {};

  if (search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(search.trim()),
      "i"
    );

    const matchingCompanies = await Company.find({
      name: searchRegex,
    }).select("_id");

    const companyIds = matchingCompanies.map(
      (company) => company._id
    );

    filter.$or = [
      { title: searchRegex },
      { location: searchRegex },
      { category: searchRegex },
      { industry: searchRegex },
      { company: { $in: companyIds } },
    ];
  }

  if (status && status !== "all") {
    const allowedStatuses = [
      "draft",
      "open",
      "closed",
      "archived",
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid job status filter");
    }

    filter.status = status;
  }

  if (employmentType && employmentType !== "all") {
    const allowedEmploymentTypes = [
      "full-time",
      "part-time",
      "contract",
      "internship",
      "temporary",
    ];

    if (!allowedEmploymentTypes.includes(employmentType)) {
      throw new Error("Invalid employment type filter");
    }

    filter.employmentType = employmentType;
  }

  if (workplaceType && workplaceType !== "all") {
    const allowedWorkplaceTypes = [
      "onsite",
      "remote",
      "hybrid",
    ];

    if (!allowedWorkplaceTypes.includes(workplaceType)) {
      throw new Error("Invalid workplace type filter");
    }

    filter.workplaceType = workplaceType;
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.min(
    50,
    Math.max(1, Number(limit) || 10)
  );

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
  };

  const sortBy = sortOptions[sort] || sortOptions.newest;
  const skip = (pageNumber - 1) * limitNumber;

  const [jobs, totalJobs] = await Promise.all([
    Job.find(filter)
      .populate("company", "name logo industry location")
      .populate("postedBy", "name email")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNumber),

    Job.countDocuments(filter),
  ]);

  return {
    jobs,
    pagination: {
      totalJobs,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalJobs / limitNumber),
      limit: limitNumber,
    },
  };
};

// ADMIN: UPDATE ANY JOB STATUS
export const updateAdminJobStatus = async (jobId, status) => {
  if (!mongoose.isValidObjectId(jobId)) {
    throw new Error("Invalid job ID");
  }

  const allowedStatuses = [
    "draft",
    "open",
    "closed",
    "archived",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid job status");
  }

  const existingJob = await Job.findById(jobId);

  if (!existingJob) {
    throw new Error("Job not found");
  }

  if (
    status === "open" &&
    existingJob.applicationDeadline &&
    existingJob.applicationDeadline <= new Date()
  ) {
    throw new Error(
      "Cannot publish a job with an expired application deadline"
    );
  }

  const updatedJob = await Job.findByIdAndUpdate(
    jobId,
    { status },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("company", "name logo industry location")
    .populate("postedBy", "name email");

  return updatedJob;
};

// ADMIN: ARCHIVE ANY JOB
export const archiveAdminJob = async (jobId) => {
  if (!mongoose.isValidObjectId(jobId)) {
    throw new Error("Invalid job ID");
  }

  const job = await Job.findByIdAndUpdate(
    jobId,
    { status: "archived" },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("company", "name logo industry location")
    .populate("postedBy", "name email");

  if (!job) {
    throw new Error("Job not found");
  }

  return job;
};

