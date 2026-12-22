import api from "./api";

// Submit an application for a job.
export const submitApplication = async (applicationData) => {
  const response = await api.post("/applications", applicationData);
  return response.data;
};

// Get the logged-in job seeker's applications.
export const getMyApplications = async (params = {}) => {
  const response = await api.get("/applications/my-applications", {
    params,
  });

  return response.data;
};

// Withdraw a submitted application.
export const withdrawApplication = async (applicationId) => {
  const response = await api.patch(
    `/applications/${applicationId}/withdraw`
  );

  return response.data;
};