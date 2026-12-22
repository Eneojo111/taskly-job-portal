import api from "./api";

// Get the logged-in job seeker's applications.
export const getMyApplications = async (params = {}) => {
  const response = await api.get("/applications/my-applications", {
    params,
  });

  return response.data;
};

// Get the logged-in job seeker's saved jobs.
export const getMySavedJobs = async (params = {}) => {
  const response = await api.get("/saved-jobs/my-saved-jobs", {
    params,
  });

  return response.data;
};

// Get the logged-in job seeker's interviews.
export const getMyInterviews = async (params = {}) => {
  const response = await api.get("/interviews/my-interviews", {
    params,
  });

  return response.data;
};