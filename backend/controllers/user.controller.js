import {
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
  deactivateUserAccount,
  getAllUsers,
  updateUserAccountStatus,
  updateUserRole,
} from "../services/user.service.js";

// GET PROFILE
export const getProfile = async (req, res, next) => {
  try {
    const user = await getUserProfile(req.user.id);

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PROFILE
export const updateProfile = async (req, res, next) => {
  try {
    const user = await updateUserProfile(req.user.id, req.body);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// CHANGE PASSWORD
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    await changeUserPassword(
      req.user.id,
      currentPassword,
      newPassword
    );

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    next(error);
  }
};

// DEACTIVATE ACCOUNT
export const deactivateAccount = async (req, res, next) => {
  try {
    await deactivateUserAccount(req.user.id, req.body.password);

    res.status(200).json({
      success: true,
      message: "Account deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: GET ALL USERS
export const getAdminUsers = async (req, res, next) => {
  try {
    const result = await getAllUsers(req.query);

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE USER ACCOUNT STATUS
export const updateAdminUserStatus = async (req, res, next) => {
  try {
    const user = await updateUserAccountStatus(
      req.user.id,
      req.params.userId,
      req.body.isActive
    );

    res.status(200).json({
      success: true,
      message: `User account ${
        user.isActive ? "activated" : "deactivated"
      } successfully`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE USER ROLE
export const updateAdminUserRole = async (req, res, next) => {
  try {
    const user = await updateUserRole(
      req.user.id,
      req.params.userId,
      req.body.role
    );

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};