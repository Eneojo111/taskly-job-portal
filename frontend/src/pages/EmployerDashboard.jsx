
import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  Clock,
  RefreshCw,
  MapPin,
  Building2,
  ArrowRight,
  ClipboardList,
} from "lucide-react";

import { Link } from "react-router-dom";
import { getEmployerDashboardData } from "../services/employerDashboardService";
import "./EmployerDashboard.css";

const initialData = {
  jobs: [],
  applications: [],
  interviews: [],
  statistics: {
    totalJobs: 0,
    openJobs: 0,
    closedJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
    totalInterviews: 0,
  },
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getStatusClass = (status) => {
  return String(status || "pending").toLowerCase();
};

const EmployerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const result = await getEmployerDashboardData();

      setDashboardData({
        ...initialData,
        ...result,
        statistics: {
          ...initialData.statistics,
          ...(result.statistics || {}),
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your employer dashboard. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const {
    jobs,
    applications,
    interviews,
    statistics,
  } = dashboardData;

  const upcomingInterviews = interviews
    .filter(
      (interview) =>
        ["scheduled", "rescheduled"].includes(interview.status) &&
        new Date(interview.scheduledAt) >= new Date()
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt) - new Date(b.scheduledAt)
    )
    .slice(0, 5);

  const recentApplications = [...applications]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  const recentJobs = [...jobs]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  if (loading) {
    return (
      <div className="employer-dashboard-loading">
        <div className="employer-dashboard-spinner"></div>
        <p>Loading your employer dashboard...</p>
      </div>
    );
  }

  return (
    <div className="employer-dashboard">
      <div className="employer-dashboard-header">
        <div>
          <span className="employer-dashboard-eyebrow">
            EMPLOYER WORKSPACE
          </span>

          <h1>Employer Overview</h1>

          <p>
            Monitor your vacancies, applications and recruitment activities.
          </p>
        </div>

        <button
          type="button"
          className="employer-refresh-button"
          onClick={() => fetchDashboardData(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "refresh-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="employer-dashboard-error">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => fetchDashboardData()}
          >
            Try again
          </button>
        </div>
      )}

      <div className="employer-statistics-grid">
        <div className="employer-stat-card">
          <div className="employer-stat-icon blue">
            <BriefcaseBusiness size={22} />
          </div>

          <div>
            <p>Total Jobs</p>
            <h2>{statistics.totalJobs}</h2>
            <span>All company vacancies</span>
          </div>
        </div>

        <div className="employer-stat-card">
          <div className="employer-stat-icon green">
            <ClipboardList size={22} />
          </div>

          <div>
            <p>Open Jobs</p>
            <h2>{statistics.openJobs}</h2>
            <span>Currently published</span>
          </div>
        </div>

        <div className="employer-stat-card">
          <div className="employer-stat-icon purple">
            <Users size={22} />
          </div>

          <div>
            <p>Total Applications</p>
            <h2>{statistics.totalApplications}</h2>
            <span>Applications received</span>
          </div>
        </div>

        <div className="employer-stat-card">
          <div className="employer-stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <p>Awaiting Review</p>
            <h2>{statistics.pendingApplications}</h2>
            <span>Pending applications</span>
          </div>
        </div>
      </div>

      <div className="employer-secondary-stats">
        <div>
          <span>Closed Vacancies</span>
          <strong>{statistics.closedJobs}</strong>
        </div>

        <div>
          <span>Scheduled Interviews</span>
          <strong>{statistics.totalInterviews}</strong>
        </div>
      </div>

      <div className="employer-dashboard-content">
        <section className="employer-dashboard-panel">
          <div className="employer-panel-header">
            <div>
              <h2>Recent Applications</h2>
              <p>Latest candidates who applied to your vacancies.</p>
            </div>

            <Link to="/dashboard" className="employer-panel-link">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="employer-empty-state">
              <Users size={30} />
              <h3>No applications yet</h3>
              <p>Applications will appear here when candidates apply.</p>
            </div>
          ) : (
            <div className="employer-application-list">
              {recentApplications.map((application) => (
                <div
                  className="employer-application-item"
                  key={application._id}
                >
                  <div className="employer-candidate-avatar">
                    {application.applicant?.name
                      ?.charAt(0)
                      ?.toUpperCase() || "C"}
                  </div>

                  <div className="employer-application-info">
                    <h3>
                      {application.applicant?.name || "Candidate"}
                    </h3>

                    <p>
                      {application.job?.title || "Job title unavailable"}
                    </p>

                    <span>{formatDate(application.createdAt)}</span>
                  </div>

                  <span
                    className={`employer-status ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {application.status || "pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="employer-dashboard-panel">
          <div className="employer-panel-header">
            <div>
              <h2>Upcoming Interviews</h2>
              <p>Your next scheduled candidate interviews.</p>
            </div>

            <Link to="/dashboard" className="employer-panel-link">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="employer-empty-state">
              <CalendarDays size={30} />
              <h3>No upcoming interviews</h3>
              <p>Scheduled interviews will appear here.</p>
            </div>
          ) : (
            <div className="employer-interview-list">
              {upcomingInterviews.map((interview) => (
                <div
                  className="employer-interview-item"
                  key={interview._id}
                >
                  <div className="employer-interview-icon">
                    <CalendarDays size={20} />
                  </div>

                  <div className="employer-interview-info">
                    <h3>{interview.title}</h3>

                    <p>
                      {interview.applicant?.name || "Candidate"}
                    </p>

                    <span>
                      {formatDateTime(interview.scheduledAt)}
                    </span>
                  </div>

                  <span
                    className={`employer-status ${getStatusClass(
                      interview.status
                    )}`}
                  >
                    {interview.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="employer-dashboard-panel employer-jobs-panel">
          <div className="employer-panel-header">
            <div>
              <h2>Recently Posted Jobs</h2>
              <p>Keep track of your latest vacancies.</p>
            </div>

            <Link to="/dashboard" className="employer-panel-link">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <div className="employer-empty-state">
              <BriefcaseBusiness size={30} />
              <h3>No vacancies posted</h3>
              <p>Your published and draft jobs will appear here.</p>
            </div>
          ) : (
            <div className="employer-job-list">
              {recentJobs.map((job) => (
                <div className="employer-job-item" key={job._id}>
                  <div className="employer-job-icon">
                    <Building2 size={20} />
                  </div>

                  <div className="employer-job-info">
                    <h3>{job.title}</h3>

                    <p>
                      <MapPin size={14} />
                      {job.location || "Location not specified"}
                    </p>

                    <span>Posted {formatDate(job.createdAt)}</span>
                  </div>

                  <span
                    className={`employer-status ${getStatusClass(
                      job.status
                    )}`}
                  >
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default EmployerDashboard;
