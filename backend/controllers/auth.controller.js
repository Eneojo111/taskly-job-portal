import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/auth.service.js";

// REGISTER
export const register = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "Account registered successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT USER
export const getMe = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT
export const logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Logout successful. Please discard your authentication token.",
  });
};
