import api from "./api";

// GET ALL USERS
export const getAdminUsers = async (params = {}) => {
  const response = await api.get("/users/admin/users", {
    params,
  });

  return response.data;
};

// ACTIVATE OR DEACTIVATE USER
export const updateAdminUserStatus = async (userId, isActive) => {
  const response = await api.patch(
    `/users/admin/users/${userId}/status`,
    { isActive }
  );

  return response.data;
};

// CHANGE USER ROLE
export const updateAdminUserRole = async (userId, role) => {
  const response = await api.patch(
    `/users/admin/users/${userId}/role`,
    { role }
  );

  return response.data;
};