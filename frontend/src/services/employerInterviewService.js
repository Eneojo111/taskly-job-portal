import api from "./api";

export const getCompanyInterviews = async (params = {}) => {
  const response = await api.get("/interviews/company", {
    params,
  });

  return response.data;
};

export const createCompanyInterview = async (interviewData) => {
  const response = await api.post("/interviews", interviewData);

  return response.data;
};

export const updateCompanyInterview = async (
  interviewId,
  interviewData
) => {
  const response = await api.patch(
    `/interviews/${interviewId}`,
    interviewData
  );

  return response.data;
};

export const completeCompanyInterview = async (
  interviewId,
  feedback
) => {
  const response = await api.patch(
    `/interviews/${interviewId}/complete`,
    { feedback }
  );

  return response.data;
};

export const cancelCompanyInterview = async (interviewId) => {
  const response = await api.patch(
    `/interviews/${interviewId}/cancel`
  );

  return response.data;
};