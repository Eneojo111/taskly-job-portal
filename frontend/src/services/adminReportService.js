import api from "./api";

// GET ALL REPORTS
export const getAdminReports = async (params = {}) => {
  const response = await api.get("/reports/admin", { params });
  return response.data;
};

// GET A SINGLE REPORT
export const getAdminReportById = async (reportId) => {
  const response = await api.get(`/reports/admin/${reportId}`);
  return response.data;
};

// UPDATE REPORT STATUS
export const updateAdminReportStatus = async (
  reportId,
  status,
  adminNotes = ""
) => {
  const response = await api.patch(
    `/reports/admin/${reportId}/status`,
    {
      status,
      adminNotes,
    }
  );

  return response.data;
};