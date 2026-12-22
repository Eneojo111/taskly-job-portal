import api from "./api";

// GET ADMIN DASHBOARD STATISTICS
export const getAdminDashboardStatistics = async () => {
  const response = await api.get("/reports/admin/dashboard");
  return response.data.report;
};