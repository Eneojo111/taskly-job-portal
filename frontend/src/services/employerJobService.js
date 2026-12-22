
import api from "./api";

// GET JOBS BELONGING TO THE LOGGED-IN EMPLOYER OR RECRUITER
export const getMyJobs = async (params = {}) => {
  const response = await api.get("/jobs/my-jobs", {
    params,
  });

  return response.data;
};

// UPDATE JOB STATUS
export const updateJobStatus = async (jobId, status) => {
  const response = await api.patch(`/jobs/${jobId}/status`, {
    status,
  });

  return response.data;
};

// ARCHIVE JOB
export const archiveJob = async (jobId) => {
  const response = await api.delete(`/jobs/${jobId}`);

  return response.data;
};
