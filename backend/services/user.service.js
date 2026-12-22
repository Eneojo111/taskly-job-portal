import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";

const allowedProfileFields = [
  "name",
  "phone",
  "headline",
  "bio",
  "location",
  "skills",
  "experience",
];

const allowedRoles = [
  "jobSeeker",
  "employer",
  "recruiter",
  "admin",
];

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// GET USER PROFILE
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId)
    .select("-password")
    .populate("company", "name logo industry");

  if (!user) {
    throw createError("User profile not found", 404);
  }

  return user;
};

// UPDATE USER PROFILE
export const updateUserProfile = async (userId, updates) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw createError("User account not found or inactive", 404);
  }

  const filteredUpdates = {};

  for (const field of allowedProfileFields) {
    if (updates[field] !== undefined) {
      filteredUpdates[field] = updates[field];
    }
  }

  Object.assign(user, filteredUpdates);

  await user.save();

  return getUserProfile(userId);
};

// CHANGE PASSWORD
export const changeUserPassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  const user = await User.findById(userId).select("+password");

  if (!user || !user.isActive) {
    throw createError("User account not found or inactive", 404);
  }

  const isPasswordCorrect = await user.comparePassword(currentPassword);

  if (!isPasswordCorrect) {
    throw createError("Current password is incorrect", 401);
  }

  if (currentPassword === newPassword) {
    throw createError(
      "New password must differ from current password",
      400
    );
  }

  user.password = newPassword;

  await user.save();

  return true;
};

// DEACTIVATE ACCOUNT
export const deactivateUserAccount = async (userId, password) => {
  const user = await User.findById(userId).select("+password");

  if (!user || !user.isActive) {
    throw createError("Account not found or already deactivated", 404);
  }

  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordCorrect) {
    throw createError("Incorrect password", 401);
  }

  user.isActive = false;

  await user.save();

  return true;
};

// GET ALL USERS FOR ADMIN
export const getAllUsers = async (filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(filters.limit) || 10, 1),
    100
  );

  const skip = (page - 1) * limit;

  const filter = {};

  if (filters.role && filters.role !== "all") {
    filter.role = filters.role;
  }

  if (filters.status === "active") {
    filter.isActive = true;
  } else if (filters.status === "inactive") {
    filter.isActive = false;
  }

  if (filters.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(filters.search.trim()),
      "i"
    );

    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  const [users, totalUsers] = await Promise.all([
    User.find(filter)
      .select("-password")
      .populate("company", "name logo industry")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      limit,
    },
  };
};

// CHECK THAT ANOTHER ACTIVE ADMINISTRATOR EXISTS
const ensureAnotherActiveAdminExists = async (userId) => {
  const activeAdmins = await User.countDocuments({
    role: "admin",
    isActive: true,
    _id: { $ne: userId },
  });

  if (activeAdmins === 0) {
    throw createError(
      "You cannot remove or deactivate the last active administrator.",
      400
    );
  }
};

// UPDATE USER ACCOUNT STATUS (ADMIN)
export const updateUserAccountStatus = async (
  adminId,
  userId,
  isActive
) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw createError("Invalid user ID", 400);
  }

  if (String(adminId) === String(userId)) {
    throw createError(
      "You cannot change your own account status from the admin panel.",
      400
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw createError("User not found", 404);
  }

  if (user.isActive === isActive) {
    throw createError(
      `This account is already ${isActive ? "active" : "inactive"}.`,
      400
    );
  }

  if (!isActive && user.role === "admin" && user.isActive) {
    await ensureAnotherActiveAdminExists(user._id);
  }

  user.isActive = isActive;

  await user.save();

  return User.findById(user._id)
    .select("-password")
    .populate("company", "name logo industry");
};

// UPDATE USER ROLE (ADMIN)
export const updateUserRole = async (
  adminId,
  userId,
  newRole
) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw createError("Invalid user ID", 400);
  }

  if (!allowedRoles.includes(newRole)) {
    throw createError("Invalid user role", 400);
  }

  if (String(adminId) === String(userId)) {
    throw createError(
      "You cannot change your own role from the admin panel.",
      400
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw createError("User not found", 404);
  }

  if (user.role === newRole) {
    throw createError("This user already has that role.", 400);
  }

  if (
    user.role === "admin" &&
    user.isActive &&
    newRole !== "admin"
  ) {
    await ensureAnotherActiveAdminExists(user._id);
  }

  user.role = newRole;

  await user.save();

  return User.findById(user._id)
    .select("-password")
    .populate("company", "name logo industry");
};