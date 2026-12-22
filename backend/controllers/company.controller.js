import {
  createCompany,
  getCompanyProfile,
  updateCompany,
  getCompanyEmployees,
  assignRecruiter,
  removeRecruiter,
  getAdminCompanies,
  updateAdminCompanyStatus,
  updateAdminCompanyVerification,
} from "../services/company.service.js";

// CREATE COMPANY
export const registerCompany = async (req, res, next) => {
  try {
    const company = await createCompany(req.user.id, req.body);

    res.status(201).json({
      success: true,
      message: "Company profile created successfully",
      company,
    });
  } catch (error) {
    next(error);
  }
};

// GET COMPANY
export const getMyCompany = async (req, res, next) => {
  try {
    const company = await getCompanyProfile(req.user.id);

    res.status(200).json({
      success: true,
      message: "Company profile retrieved successfully",
      company,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE COMPANY
export const editCompany = async (req, res, next) => {
  try {
    const company = await updateCompany(req.user.id, req.body);

    res.status(200).json({
      success: true,
      message: "Company profile updated successfully",
      company,
    });
  } catch (error) {
    next(error);
  }
};

// GET COMPANY EMPLOYEES
export const getEmployees = async (req, res, next) => {
  try {
    const employees = await getCompanyEmployees(req.user.id);

    res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    next(error);
  }
};

// ASSIGN RECRUITER
export const addRecruiter = async (req, res, next) => {
  try {
    const recruiter = await assignRecruiter(
      req.user.id,
      req.body.email
    );

    res.status(201).json({
      success: true,
      message: "Recruiter assigned successfully",
      recruiter: {
        id: recruiter._id,
        name: recruiter.name,
        email: recruiter.email,
        role: recruiter.role,
        company: recruiter.company,
      },
    });
  } catch (error) {
    next(error);
  }
};

// REMOVE RECRUITER
export const deleteRecruiter = async (req, res, next) => {
  try {
    const recruiter = await removeRecruiter(
      req.user.id,
      req.params.recruiterId
    );

    res.status(200).json({
      success: true,
      message: "Recruiter removed successfully",
      recruiter: {
        id: recruiter._id,
        name: recruiter.name,
        email: recruiter.email,
        role: recruiter.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: GET ALL COMPANIES
export const getCompaniesForAdmin = async (req, res, next) => {
  try {
    const result = await getAdminCompanies(req.query);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE COMPANY STATUS
export const changeAdminCompanyStatus = async (req, res, next) => {
  try {
    const company = await updateAdminCompanyStatus(
      req.params.companyId,
      req.body.isActive
    );

    res.status(200).json({
      success: true,
      message: `Company ${
        company.isActive ? "activated" : "deactivated"
      } successfully`,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE COMPANY VERIFICATION
export const changeAdminCompanyVerification = async (
  req,
  res,
  next
) => {
  try {
    const company = await updateAdminCompanyVerification(
      req.params.companyId,
      req.body.isVerified
    );

    res.status(200).json({
      success: true,
      message: company.isVerified
        ? "Company verified successfully"
        : "Company verification removed successfully",
      company,
    });
  } catch (error) {
    next(error);
  }
};
