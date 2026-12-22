
import api from "./api";

// Retrieve the logged-in job seeker's saved jobs.
export const getMySavedJobs = async (params = {}) => {
  const response = await api.get("/saved-jobs/my-saved-jobs", {
    params,
  });

  return response.data;
};

// Save a job for the logged-in job seeker.
export const saveJob = async (jobId) => {
  const response = await api.post("/saved-jobs", {
    jobId,
  });

  return response.data;
};

// Remove a saved-job record using its saved-job ID.
export const removeSavedJob = async (savedJobId) => {
  const response = await api.delete(`/saved-jobs/${savedJobId}`);

  return response.data;
};
