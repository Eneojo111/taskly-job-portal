import api from "./api";

export const getCompanyRecruiters = async () => {
  const response = await api.get("/companies/employees");
  return response.data;
};

export const addCompanyRecruiter = async (email) => {
  const response = await api.post("/companies/recruiters", {
    email,
  });

  return response.data;
};

export const removeCompanyRecruiter = async (recruiterId) => {
  const response = await api.delete(
    `/companies/recruiters/${recruiterId}`
  );

  return response.data;
};