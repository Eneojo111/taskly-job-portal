import api from "./api";

export const getAdminCompanies = async (params = {}) => {
  const response = await api.get("/companies/admin/companies", {
    params,
  });

  return response.data;
};

export const updateAdminCompanyStatus = async (companyId, isActive) => {
  const response = await api.patch(
    `/companies/admin/${companyId}/status`,
    { isActive }
  );

  return response.data;
};

export const updateAdminCompanyVerification = async (
  companyId,
  isVerified
) => {
  const response = await api.patch(
    `/companies/admin/${companyId}/verification`,
    { isVerified }
  );

  return response.data;
};