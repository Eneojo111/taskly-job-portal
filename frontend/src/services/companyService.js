import api from "./api";

export const getMyCompany = async () => {
  const response = await api.get("/companies/profile");
  return response.data;
};

export const updateMyCompany = async (companyData) => {
  const response = await api.patch("/companies/profile", companyData);
  return response.data;
};