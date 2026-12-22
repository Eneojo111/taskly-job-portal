import User from "../models/user.model.js";
import { generateToken } from "../utils/generateToken.js";

const publicRoles = ["jobSeeker", "employer"];

// REGISTER USER
export const registerUser = async (userData) => {
  const { name, email, password, role } = userData;

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const assignedRole = role || "jobSeeker";

  if (!publicRoles.includes(assignedRole)) {
    const error = new Error("You cannot register with this role");
    error.statusCode = 403;
    throw error;
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: assignedRole,
  });

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
    },
    token,
  };
};

// LOGIN USER
export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("This account has been deactivated");
    error.statusCode = 403;
    throw error;
  }

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
    token,
  };
};

// GET LOGGED-IN USER
export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    const error = new Error("User account not found or inactive");
    error.statusCode = 404;
    throw error;
  }

  return user;
};
