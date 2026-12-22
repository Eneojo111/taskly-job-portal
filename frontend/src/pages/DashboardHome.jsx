import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  getMyApplications,
  getMySavedJobs,
  getMyInterviews,
} from "../services/dashboardService";

import {
  getAdminDashboardStatistics,
  // getAdminPendingReportsCount,
} from "../services/adminDashboardService";

import SavedJobs from "./SavedJobs";
import FindJobs from "./FindJobs";
import MyApplications from "./MyApplications";
import MyInterviews from "./MyInterviews";
import MyProfile from "./MyProfile";
import Settings from "./Settings";
import MyJobs from "./MyJobs";
import EmployerDashboard from "./EmployerDashboard";
import EmployerApplications from "./EmployerApplications";
import EmployerInterviews from "./EmployerInterviews";
import CompanyProfile from "./CompanyProfile";
import RecruiterManagement from "./RecruiterManagement";
import Candidates from "./Candidates";
import AdminUsers from "./AdminUsers";
import AdminJobs from "./AdminJobs";
import AdminCompanies from "./AdminCompanies";
import AdminReports from "./AdminReports";

import "./Dashboard.css";
import "./DashboardData.css";

const navigationByRole = {
  jobSeeker: [
    { label: "Overview", icon: "⌂" },
    { label: "Find jobs", icon: "⌕" },
    { label: "My applications", icon: "▤" },
    { label: "Saved jobs", icon: "♡" },
    { label: "Interviews", icon: "▦" },
    { label: "My profile", icon: "◉" },
    { label: "Settings", icon: "⚙" },
  ],

  employer: [
    { label: "Overview", icon: "⌂" },
    { label: "Manage jobs", icon: "▤" },
    { label: "Applications", icon: "▣" },
    { label: "Interviews", icon: "▦" },
    { label: "Company profile", icon: "◉" },
    { label: "Recruiters", icon: "♙" },
    { label: "Settings", icon: "⚙" },
  ],

  recruiter: [
    { label: "Overview", icon: "⌂" },
    { label: "Manage jobs", icon: "▤" },
    { label: "Candidates", icon: "♙" },
    { label: "Applications", icon: "▣" },
    { label: "Interviews", icon: "▦" },
    { label: "Settings", icon: "⚙" },
  ],

  admin: [
    { label: "Overview", icon: "⌂" },
    { label: "Users", icon: "♙" },
    { label: "Jobs", icon: "▤" },
    { label: "Companies", icon: "▦" },
    { label: "Reports", icon: "▥" },
    { label: "Settings", icon: "⚙" },
  ],
};

const dashboardContentByRole = {
  jobSeeker: {
    heading: "Your job search at a glance",
    description:
      "Keep track of opportunities and stay organised throughout your job search.",
    cards: [
      {
        label: "Applications sent",
        helper: "Your submitted applications",
      },
      {
        label: "Saved jobs",
        helper: "Opportunities you've bookmarked",
      },
      {
        label: "Upcoming interviews",
        helper: "Your scheduled interviews",
      },
    ],
    activityTitle: "Recent job search activity",
    activityDescription:
      "Your applications, saved jobs and interview updates will appear here.",
  },

  employer: {
    heading: "Your hiring activity at a glance",
    description:
      "Manage your vacancies and keep up with candidates in one place.",
    cards: [
      {
        label: "Active job posts",
        helper: "Your currently published vacancies",
      },
      {
        label: "Applications received",
        helper: "Candidates who have applied",
      },
      {
        label: "Upcoming interviews",
        helper: "Your scheduled candidate interviews",
      },
    ],
    activityTitle: "Recent hiring activity",
    activityDescription:
      "New applications and hiring updates will appear here.",
  },

  recruiter: {
    heading: "Your recruitment activity at a glance",
    description:
      "Keep your vacancies, candidates and interviews organised.",
    cards: [
      {
        label: "Managed vacancies",
        helper: "Jobs under your management",
      },
      {
        label: "Applications received",
        helper: "Applications to review",
      },
      {
        label: "Upcoming interviews",
        helper: "Your scheduled interviews",
      },
    ],
    activityTitle: "Recent recruitment activity",
    activityDescription:
      "Candidate and application updates will appear here.",
  },

  admin: {
    heading: "Platform overview",
    description:
      "Monitor and manage the Taskly platform from your administrator workspace.",
    cards: [
      {
        label: "Registered users",
        helper: "Users across the platform",
      },
      {
        label: "Published jobs",
        helper: "Currently open vacancies on Taskly",
      },
      {
        label: "Reports to review",
        helper: "Pending reports requiring attention",
      },
    ],
    activityTitle: "Recent platform activity",
    activityDescription:
      "Platform events and administrative updates will appear here.",
  },
};

const initialAdminStatistics = {
  users: {
    total: 0,
    jobSeekers: 0,
    employers: 0,
    recruiters: 0,
    admins: 0,
  },
  companies: {
    total: 0,
  },
  jobs: {
    total: 0,
    open: 0,
  },
  applications: {
    total: 0,
  },
  interviews: {
    total: 0,
  },
  pendingReports: 0,
};

const formatRole = (role) => {
  const labels = {
    jobSeeker: "Job Seeker",
    employer: "Employer",
    recruiter: "Recruiter",
    admin: "Administrator",
  };

  return labels[role] || "Taskly Member";
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return (
    parts
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "T"
  );
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatStatus = (status = "") => {
  if (!status) return "Pending";

  return status
    .replace(/([A-Z])/g, " $1")
    .replace(/[\\_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const DashboardHome = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(null);

  const [dashboardData, setDashboardData] = useState({
    applications: [],
    savedJobs: [],
    interviews: [],
    applicationTotal: 0,
    savedJobsTotal: 0,
  });

  const [adminStatistics, setAdminStatistics] = useState(
    initialAdminStatistics
  );

  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const role = user?.role || "jobSeeker";

  const navigation =
    navigationByRole[role] || navigationByRole.jobSeeker;

  const content =
    dashboardContentByRole[role] || dashboardContentByRole.jobSeeker;

  const pageTitle = useMemo(() => {
    if (activeSection === "Overview") return "Dashboard";
    return activeSection;
  }, [activeSection]);

  // LOAD JOB SEEKER AND ADMIN DASHBOARD DATA
  useEffect(() => {
    if (!["jobSeeker", "admin"].includes(role)) return;

    let isMounted = true;

    const loadDashboardData = async () => {
      setDashboardLoading(true);
      setDashboardError("");

      try {
        if (role === "jobSeeker") {
          const results = await Promise.allSettled([
            getMyApplications({ page: 1, limit: 50 }),
            getMySavedJobs({ page: 1, limit: 50 }),
            getMyInterviews({ page: 1, limit: 50 }),
          ]);

          if (!isMounted) return;

          const [
            applicationsResult,
            savedJobsResult,
            interviewsResult,
          ] = results;

          const applications =
            applicationsResult.status === "fulfilled"
              ? applicationsResult.value.applications || []
              : [];

          const savedJobs =
            savedJobsResult.status === "fulfilled"
              ? savedJobsResult.value.savedJobs || []
              : [];

          const interviews =
            interviewsResult.status === "fulfilled"
              ? interviewsResult.value.interviews || []
              : [];

          const applicationTotal =
            applicationsResult.status === "fulfilled"
              ? applicationsResult.value.pagination?.total ??
                applications.length
              : 0;

          const savedJobsTotal =
            savedJobsResult.status === "fulfilled"
              ? savedJobsResult.value.pagination?.total ??
                savedJobs.length
              : 0;

          setDashboardData({
            applications,
            savedJobs,
            interviews,
            applicationTotal,
            savedJobsTotal,
          });

          const failedRequests = results.filter(
            (result) => result.status === "rejected"
          );

          if (failedRequests.length > 0) {
            setDashboardError(
              "Some dashboard information could not be loaded. You can try refreshing the data."
            );
          }
        }

        if (role === "admin") {
          const results = await Promise.allSettled([
            getAdminDashboardStatistics(),
            getAdminPendingReportsCount(),
          ]);

          if (!isMounted) return;

          const [statisticsResult, reportsResult] = results;

          if (statisticsResult.status === "fulfilled") {
            const statistics = statisticsResult.value || {};

            setAdminStatistics({
              ...initialAdminStatistics,
              ...statistics,
              users: {
                ...initialAdminStatistics.users,
                ...(statistics.users || {}),
              },
              companies: {
                ...initialAdminStatistics.companies,
                ...(statistics.companies || {}),
              },
              jobs: {
                ...initialAdminStatistics.jobs,
                ...(statistics.jobs || {}),
              },
              applications: {
                ...initialAdminStatistics.applications,
                ...(statistics.applications || {}),
              },
              interviews: {
                ...initialAdminStatistics.interviews,
                ...(statistics.interviews || {}),
              },
              pendingReports:
                reportsResult.status === "fulfilled"
                  ? reportsResult.value
                  : 0,
            });
          }

          if (
            statisticsResult.status === "rejected" ||
            reportsResult.status === "rejected"
          ) {
            setDashboardError(
              "Some administrator statistics could not be loaded. Please try refreshing."
            );
          }
        }
      } catch (error) {
        if (isMounted) {
          setDashboardError(
            error?.response?.data?.message ||
              "Unable to load dashboard information. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setDashboardLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [role, refreshKey]);

  // LISTEN FOR CREATE AND EDIT JOB EVENTS
  useEffect(() => {
    const handleCreateJob = () => {
      setSelectedJobId(null);
      setActiveSection("Post a Job");
    };

    const handleEditJob = (event) => {
      setSelectedJobId(event.detail.jobId);
      setActiveSection("Edit Job");
    };

    window.addEventListener("taskly-create-job", handleCreateJob);
    window.addEventListener("taskly-edit-job", handleEditJob);

    return () => {
      window.removeEventListener("taskly-create-job", handleCreateJob);
      window.removeEventListener("taskly-edit-job", handleEditJob);
    };
  }, []);

  const upcomingInterviews = useMemo(() => {
    const now = new Date();

    return dashboardData.interviews.filter((interview) => {
      const scheduledDate = new Date(interview.scheduledAt);

      const isFutureDate =
        !Number.isNaN(scheduledDate.getTime()) &&
        scheduledDate > now;

      const isActiveInterview = ![
        "completed",
        "cancelled",
      ].includes(interview.status);

      return isFutureDate && isActiveInterview;
    });
  }, [dashboardData.interviews]);

  const activityItems = useMemo(() => {
    const applicationActivities = dashboardData.applications.map(
      (application) => ({
        id: `application-${application._id}`,
        type: "application",
        title: application.job?.title || "Job application",
        description: `Application status: ${formatStatus(
          application.status
        )}`,
        date: application.createdAt,
        icon: "▤",
        status: application.status,
      })
    );

    const savedJobActivities = dashboardData.savedJobs.map(
      (savedJob) => ({
        id: `saved-${savedJob._id}`,
        type: "saved",
        title: savedJob.job?.title || "Saved job",
        description: "You saved this job opportunity.",
        date: savedJob.createdAt,
        icon: "♡",
        status: "saved",
      })
    );

    const interviewActivities = dashboardData.interviews.map(
      (interview) => ({
        id: `interview-${interview._id}`,
        type: "interview",
        title:
          interview.title ||
          interview.job?.title ||
          "Interview",
        description: `Interview ${formatStatus(interview.status)}`,
        date: interview.scheduledAt,
        icon: "◷",
        status: interview.status,
      })
    );

    return [
      ...applicationActivities,
      ...savedJobActivities,
      ...interviewActivities,
    ]
      .filter((item) => item.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);
  }, [
    dashboardData.applications,
    dashboardData.savedJobs,
    dashboardData.interviews,
  ]);

  const handleNavigation = (label) => {
    setActiveSection(label);
    setSidebarOpen(false);
    setLogoutError("");
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error?.response?.data?.message ||
          "Your session was cleared, but the server could not confirm sign-out."
      );
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  const getCardValue = (index) => {
    if (dashboardLoading) return "…";

    if (role === "jobSeeker") {
      if (index === 0) return dashboardData.applicationTotal;
      if (index === 1) return dashboardData.savedJobsTotal;
      if (index === 2) return upcomingInterviews.length;
    }

    if (role === "admin") {
      if (index === 0) return adminStatistics.users.total;
      if (index === 1) return adminStatistics.jobs.open;
      if (index === 2) return adminStatistics.pendingReports;
    }

    return "—";
  };

  return (
    <div className="taskly-dashboard">
      {sidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "is-open" : ""
        }`}
      >
        <div className="dashboard-brand">
          <span className="dashboard-brand-mark">t</span>
          <span>
            taskly<span className="dashboard-brand-dot">.</span>
          </span>
        </div>

        <div className="dashboard-workspace-label">
          WORKSPACE
        </div>

        <nav
          className="dashboard-navigation"
          aria-label="Dashboard navigation"
        >
          {navigation.map((item) => (
            <button
              type="button"
              key={item.label}
              className={`dashboard-nav-item ${
                activeSection === item.label ? "active" : ""
              }`}
              onClick={() => handleNavigation(item.label)}
              aria-current={
                activeSection === item.label ? "page" : undefined
              }
            >
              <span
                className="dashboard-nav-icon"
                aria-hidden="true"
              >
                {item.icon}
              </span>

              <span>{item.label}</span>

              {activeSection === item.label && (
                <span className="dashboard-nav-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-help-card">
            <div className="dashboard-help-icon">?</div>
            <strong>Need a hand?</strong>
            <p>
              Taskly support and help resources will be available here.
            </p>
          </div>

          <button
            type="button"
            className="dashboard-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span aria-hidden="true">↪</span>
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-menu-toggle"
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>

            <div>
              <p className="dashboard-topbar-kicker">
                TASKLY WORKSPACE
              </p>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="dashboard-topbar-user">
            <div className="dashboard-user-copy">
              <strong>{user?.name || "Taskly Member"}</strong>
              <span>{formatRole(role)}</span>
            </div>

            <div
              className="dashboard-avatar"
              aria-label={`${user?.name || "User"} profile`}
            >
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          {role === "jobSeeker" &&
          activeSection === "Find jobs" ? (
            <section className="dashboard-find-jobs-section">
              <FindJobs />
            </section>
          ) : role === "jobSeeker" &&
            activeSection === "My applications" ? (
            <section className="dashboard-my-applications-section">
              <MyApplications />
            </section>
          ) : role === "jobSeeker" &&
            activeSection === "Saved jobs" ? (
            <section className="dashboard-saved-jobs-section">
              <SavedJobs onSavedJobsChange={handleRefresh} />
            </section>
          ) : role === "jobSeeker" &&
            activeSection === "Interviews" ? (
            <section className="dashboard-my-interviews-section">
              <MyInterviews onInterviewsChange={handleRefresh} />
            </section>
          ) : role === "jobSeeker" &&
            activeSection === "My profile" ? (
            <section className="dashboard-my-profile-section">
              <MyProfile />
            </section>
          ) : (role === "employer" || role === "recruiter") &&
            activeSection === "Overview" ? (
            <EmployerDashboard />
          ) : (role === "employer" || role === "recruiter") &&
            activeSection === "Manage jobs" ? (
            <section className="dashboard-manage-jobs-section">
              <MyJobs />
            </section>
          ) : role === "recruiter" &&
            activeSection === "Candidates" ? (
            <section className="dashboard-candidates-section">
              <Candidates />
            </section>
          ) : (role === "employer" || role === "recruiter") &&
            activeSection === "Applications" ? (
            <section className="dashboard-employer-applications-section">
              <EmployerApplications />
            </section>
          ) : (role === "employer" || role === "recruiter") &&
            activeSection === "Interviews" ? (
            <section className="dashboard-employer-interviews-section">
              <EmployerInterviews />
            </section>
          ) : role === "employer" &&
            activeSection === "Company profile" ? (
            <section className="dashboard-company-profile-section">
              <CompanyProfile />
            </section>
          ) : role === "employer" &&
            activeSection === "Recruiters" ? (
            <section className="dashboard-recruiter-management-section">
              <RecruiterManagement />
            </section>
          ) : role === "admin" &&
            activeSection === "Jobs" ? (
            <section className="dashboard-admin-jobs-section">
              <AdminJobs />
            </section>
          ) : role === "admin" &&
            activeSection === "Companies" ? (
            <section className="dashboard-admin-companies-section">
              <AdminCompanies />
            </section>
          ) : role === "admin" &&
            activeSection === "Users" ? (
            <section className="dashboard-admin-users-section">
              <AdminUsers />
            </section>
          ) : role === "admin" &&
            activeSection === "Reports" ? (
            <section className="dashboard-admin-reports-section">
              <AdminReports />
            </section>
          ) : activeSection === "Settings" ? (
            <section className="dashboard-settings-section">
              <Settings />
            </section>
          ) : activeSection === "Overview" ? (
            <>
              <section className="dashboard-welcome">
                <div>
                  <span className="dashboard-eyebrow">
                    YOUR TASKLY SPACE
                  </span>

                  <h2>
                    Welcome back,{" "}
                    {user?.name?.split(" ")[0] || "there"}!
                  </h2>

                  <p>{content.description}</p>
                </div>

                <div
                  className="dashboard-welcome-art"
                  aria-hidden="true"
                >
                  <div className="welcome-art-circle welcome-art-circle-one" />
                  <div className="welcome-art-circle welcome-art-circle-two" />

                  <div className="welcome-art-card">
                    <span>✦</span>
                    <strong>Make your next move.</strong>
                    <small>
                      Your next opportunity starts here.
                    </small>
                  </div>
                </div>
              </section>

              <section className="dashboard-section">
                <div className="dashboard-section-heading">
                  <div>
                    <h3>{content.heading}</h3>
                    <p>
                      {role === "jobSeeker"
                        ? "Your dashboard figures are connected to your Taskly account."
                        : role === "admin"
                        ? "Live platform statistics from your Taskly database."
                        : "Live figures will appear here as each feature is connected."}
                    </p>
                  </div>

                  {(role === "jobSeeker" || role === "admin") && (
                    <button
                      type="button"
                      className="dashboard-refresh-button"
                      onClick={handleRefresh}
                      disabled={dashboardLoading}
                    >
                      <span aria-hidden="true">↻</span>
                      {dashboardLoading
                        ? "Refreshing..."
                        : "Refresh"}
                    </button>
                  )}
                </div>

                <div className="dashboard-stat-grid">
                  {content.cards.map((card, index) => (
                    <article
                      className="dashboard-stat-card"
                      key={card.label}
                    >
                      <div
                        className={`dashboard-stat-icon stat-icon-${
                          index + 1
                        }`}
                      >
                        {["↗", "▣", "◷"][index]}
                      </div>

                      <span className="dashboard-stat-label">
                        {card.label}
                      </span>

                      <strong className="dashboard-stat-value">
                        {getCardValue(index)}
                      </strong>

                      <span className="dashboard-stat-helper">
                        {card.helper}
                      </span>
                    </article>
                  ))}
                </div>

                {dashboardError && (
                  <div
                    className="dashboard-data-error"
                    role="alert"
                  >
                    <span>{dashboardError}</span>

                    <button
                      type="button"
                      onClick={handleRefresh}
                    >
                      Try again
                    </button>
                  </div>
                )}
              </section>

              {role === "admin" && (
                <section className="dashboard-section">
                  <div className="dashboard-section-heading">
                    <div>
                      <h3>Additional platform statistics</h3>
                      <p>
                        A broader view of registered Taskly activity.
                      </p>
                    </div>
                  </div>

                  <div className="dashboard-stat-grid">
                    {[
                      {
                        label: "Total companies",
                        value: adminStatistics.companies.total,
                      },
                      {
                        label: "Total applications",
                        value: adminStatistics.applications.total,
                      },
                      {
                        label: "Total interviews",
                        value: adminStatistics.interviews.total,
                      },
                      {
                        label: "Total job seekers",
                        value: adminStatistics.users.jobSeekers,
                      },
                      {
                        label: "Total employers",
                        value: adminStatistics.users.employers,
                      },
                      {
                        label: "Total recruiters",
                        value: adminStatistics.users.recruiters,
                      },
                      {
                        label: "Total administrators",
                        value: adminStatistics.users.admins,
                      },
                    ].map((item) => (
                      <article
                        className="dashboard-stat-card"
                        key={item.label}
                      >
                        <span className="dashboard-stat-label">
                          {item.label}
                        </span>

                        <strong className="dashboard-stat-value">
                          {dashboardLoading ? "…" : item.value}
                        </strong>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              <section className="dashboard-lower-grid">
                <article className="dashboard-panel dashboard-activity-panel">
                  <div className="dashboard-panel-heading">
                    <div>
                      <h3>{content.activityTitle}</h3>
                      <p>
                        Stay up to date with what's happening.
                      </p>
                    </div>

                    <span className="dashboard-panel-badge">
                      ACTIVITY
                    </span>
                  </div>

                  {role === "jobSeeker" ? (
                    <div className="dashboard-activity-content">
                      {dashboardLoading ? (
                        <div className="dashboard-data-loading">
                          Loading your recent activity...
                        </div>
                      ) : activityItems.length > 0 ? (
                        <div className="dashboard-activity-list">
                          {activityItems.map((item) => (
                            <div
                              className="dashboard-activity-item"
                              key={item.id}
                            >
                              <div
                                className={`dashboard-activity-icon activity-${item.type}`}
                              >
                                {item.icon}
                              </div>

                              <div className="dashboard-activity-copy">
                                <strong>{item.title}</strong>
                                <span>{item.description}</span>
                                <small>
                                  {item.type === "interview"
                                    ? formatDateTime(item.date)
                                    : formatDate(item.date)}
                                </small>
                              </div>

                              <span
                                className={`dashboard-activity-status status-${String(
                                  item.status || "pending"
                                )
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]+/g, "-")}`}
                              >
                                {formatStatus(item.status)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="dashboard-empty-state">
                          <div className="dashboard-empty-icon">
                            ▤
                          </div>
                          <strong>
                            No activity to show yet
                          </strong>
                          <p>{content.activityDescription}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="dashboard-empty-state">
                      <div className="dashboard-empty-icon">
                        ▤
                      </div>
                      <strong>No activity to show yet</strong>
                      <p>{content.activityDescription}</p>
                    </div>
                  )}
                </article>

                <article className="dashboard-panel dashboard-account-panel">
                  <div className="dashboard-panel-heading">
                    <div>
                      <h3>Account details</h3>
                      <p>
                        Your Taskly account information.
                      </p>
                    </div>
                  </div>

                  <div className="dashboard-account-avatar">
                    {getInitials(user?.name)}
                  </div>

                  <h4>{user?.name || "Taskly Member"}</h4>

                  <p className="dashboard-account-role">
                    {formatRole(role)}
                  </p>

                  <div className="dashboard-account-details">
                    <div>
                      <span>Email address</span>
                      <strong>
                        {user?.email || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Verification status</span>
                      <strong
                        className={
                          user?.isVerified
                            ? "verified"
                            : "unverified"
                        }
                      >
                        <i />
                        {user?.isVerified
                          ? "Verified"
                          : "Not yet verified"}
                      </strong>
                    </div>
                  </div>
                </article>
              </section>
            </>
          ) : (
            <section className="dashboard-coming-soon">
              <div className="dashboard-coming-icon">✦</div>

              <span className="dashboard-eyebrow">
                TASKLY WORKSPACE
              </span>

              <h2>{activeSection}</h2>

              <p>
                This section is part of the Taskly dashboard navigation.
                We'll connect it to the appropriate backend features in
                the upcoming implementation phases.
              </p>

              <button
                type="button"
                className="dashboard-primary-button"
                onClick={() => setActiveSection("Overview")}
              >
                Return to overview
              </button>
            </section>
          )}
        </main>

        {logoutError && (
          <p
            className="dashboard-logout-notice"
            role="status"
          >
            {logoutError}
          </p>
        )}

        <footer className="dashboard-footer">
          <span>
            © {new Date().getFullYear()} Taskly. All rights reserved.
          </span>
          <span>
            Your next opportunity starts here.
          </span>
        </footer>
      </div>
    </div>
  );
};

export default DashboardHome;