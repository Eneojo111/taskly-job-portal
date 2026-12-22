import api from "./api";

// GET JOBS BELONGING TO THE LOGGED-IN EMPLOYER'S COMPANY
export const getEmployerJobs = async (params = {}) => {
  const response = await api.get("/jobs/my-jobs", { params });
  return response.data;
};

// GET APPLICATIONS RECEIVED BY THE COMPANY
export const getCompanyApplications = async (params = {}) => {
  const response = await api.get("/applications/company", { params });
  return response.data;
};

// UPDATE AN APPLICATION'S STATUS
export const updateApplicationStatus = async (
  applicationId,
  status,
  employerNotes = ""
) => {
  const response = await api.patch(
    `/applications/${applicationId}/status`,
    {
      status,
      employerNotes,
    }
  );

  return response.data;
};

// GET INTERVIEWS BELONGING TO THE COMPANY
export const getCompanyInterviews = async (params = {}) => {
  const response = await api.get("/interviews/company", { params });
  return response.data;
};

// GET EMPLOYER DASHBOARD ANALYTICS
export const getEmployerDashboardStatistics = async () => {
  const response = await api.get("/reports/employer/dashboard");
  return response.data.report;
};

// LOAD EMPLOYER DASHBOARD DATA
export const getEmployerDashboardData = async () => {
  const [
    statisticsResponse,
    jobsResponse,
    applicationsResponse,
    interviewsResponse,
  ] = await Promise.all([
    getEmployerDashboardStatistics(),
    getEmployerJobs({ page: 1, limit: 5 }),
    getCompanyApplications({ page: 1, limit: 5 }),
    getCompanyInterviews({ page: 1, limit: 50 }),
  ]);

  const jobs = jobsResponse.jobs || [];
  const applications = applicationsResponse.applications || [];
  const interviews = interviewsResponse.interviews || [];

  return {
    jobs,
    applications,
    interviews,

    statistics: {
      totalJobs: statisticsResponse.jobs?.total || 0,
      openJobs: statisticsResponse.jobs?.open || 0,
      closedJobs: statisticsResponse.jobs?.closed || 0,

      totalApplications: statisticsResponse.applications?.total || 0,

      pendingApplications:
        statisticsResponse.applications?.byStatus?.pending || 0,

      totalInterviews: statisticsResponse.interviews?.total || 0,
    },
  };
};