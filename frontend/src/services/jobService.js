import api from "./api";

// Fetch jobs using search, filters, sorting and pagination.
export const getJobs = async (params = {}) => {
  const response = await api.get("/jobs", {
    params,
  });

  return response.data;
};

// Fetch a single job by its ID.
// This will also be used when we build the Job Details page.
export const getJobById = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);

  return response.data;
};