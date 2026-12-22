import api from "./api";

export const getAdminJobs = async (params = {}) => {
  const response = await api.get("/jobs/admin/jobs", { params });
  return response.data;
};

export const updateAdminJobStatus = async (jobId, status) => {
  const response = await api.patch(
    `/jobs/admin/${jobId}/status`,
    { status }
  );

  return response.data;
};

export const archiveAdminJob = async (jobId) => {
  const response = await api.delete(`/jobs/admin/${jobId}`);
  return response.data;
};