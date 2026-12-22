import api from "./api";

export const getMyInterviews = async (params = {}) => {
  const response = await api.get("/interviews/my-interviews", {
    params,
  });

  return response.data;
};

export const getInterviewById = async (interviewId) => {
  const response = await api.get(`/interviews/${interviewId}`);
  return response.data;
};

export const cancelInterview = async (interviewId) => {
  const response = await api.patch(
    `/interviews/${interviewId}/cancel`
  );

  return response.data;
};