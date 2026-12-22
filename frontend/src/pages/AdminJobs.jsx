import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  BriefcaseBusiness,
  Building2,
  MapPin,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Archive,
  AlertCircle,
  LoaderCircle,
  Filter,
  X,
} from "lucide-react";

import {
  getAdminJobs,
  updateAdminJobStatus,
  archiveAdminJob,
} from "../services/adminJobService";

import "./AdminJobs.css";

const statusOptions = [
  "draft",
  "open",
  "closed",
  "archived",
];

const employmentTypes = [
  "full-time",
  "part-time",
  "contract",
  "internship",
  "temporary",
];

const workplaceTypes = [
  "onsite",
  "remote",
  "hybrid",
];

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatSalary = (salary) => {
  if (!salary) return "Not specified";

  const currency = salary.currency || "USD";

  if (salary.isNegotiable) {
    return "Negotiable";
  }

  if (salary.min && salary.max) {
    return `${currency} ${Number(salary.min).toLocaleString()} - ${Number(
      salary.max
    ).toLocaleString()}`;
  }

  if (salary.min) {
    return `From ${currency} ${Number(
      salary.min
    ).toLocaleString()}`;
  }

  if (salary.max) {
    return `Up to ${currency} ${Number(
      salary.max
    ).toLocaleString()}`;
  }

  return "Not specified";
};

const getCompanyName = (job) => {
  if (job.company && typeof job.company === "object") {
    return job.company.name || "Unknown company";
  }

  return "Unknown company";
};

const getPosterName = (job) => {
  if (job.postedBy && typeof job.postedBy === "object") {
    return job.postedBy.name || "Unknown user";
  }

  return "Unknown user";
};

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    totalJobs: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [employmentFilter, setEmploymentFilter] = useState("all");
  const [workplaceFilter, setWorkplaceFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingJobId, setUpdatingJobId] = useState("");
  const [archivingJobId, setArchivingJobId] = useState("");

  const fetchJobs = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");
        setSuccess("");

        const response = await getAdminJobs({
          search: search.trim(),
          status: statusFilter,
          employmentType: employmentFilter,
          workplaceType: workplaceFilter,
          page,
          limit: 10,
        });

        setJobs(response.jobs || []);

        setPagination(
          response.pagination || {
            totalJobs: 0,
            currentPage: 1,
            totalPages: 1,
            limit: 10,
          }
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load jobs. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      search,
      statusFilter,
      employmentFilter,
      workplaceFilter,
      page,
    ]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchJobs();
    }, 300);

    return () => clearTimeout(timeout);
  }, [fetchJobs]);

  const handleStatusChange = async (jobId, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this job's status to "${formatLabel(
        newStatus
      )}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingJobId(jobId);
      setError("");
      setSuccess("");

      await updateAdminJobStatus(jobId, newStatus);

      setSuccess("Job status updated successfully.");
      await fetchJobs(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update job status."
      );
    } finally {
      setUpdatingJobId("");
    }
  };

  const handleArchiveJob = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      setArchivingJobId(job._id);
      setError("");
      setSuccess("");

      await archiveAdminJob(job._id);

      setSuccess("Job archived successfully.");
      await fetchJobs(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to archive this job."
      );
    } finally {
      setArchivingJobId("");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setEmploymentFilter("all");
    setWorkplaceFilter("all");
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    employmentFilter !== "all" ||
    workplaceFilter !== "all";

  const totalJobs = pagination.totalJobs || 0;

  const openJobs = jobs.filter(
    (job) => job.status === "open"
  ).length;

  const draftJobs = jobs.filter(
    (job) => job.status === "draft"
  ).length;

  const closedJobs = jobs.filter(
    (job) => job.status === "closed"
  ).length;

  return (
    <div className="admin-jobs-page">
      <div className="admin-jobs-header">
        <div>
          <span className="admin-jobs-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Job Management</h1>

          <p>
            Monitor, manage, and control job listings across
            the Taskly platform.
          </p>
        </div>

        <button
          type="button"
          className="admin-jobs-refresh"
          onClick={() => fetchJobs(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "admin-jobs-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-jobs-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="admin-jobs-alert success">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="admin-jobs-stats">
        <div className="admin-jobs-stat-card">
          <div className="admin-jobs-stat-icon blue">
            <BriefcaseBusiness size={21} />
          </div>

          <div>
            <span>Total Jobs</span>
            <h3>{totalJobs.toLocaleString()}</h3>
            <small>Across the platform</small>
          </div>
        </div>

        <div className="admin-jobs-stat-card">
          <div className="admin-jobs-stat-icon green">
            <BriefcaseBusiness size={21} />
          </div>

          <div>
            <span>Open Jobs</span>
            <h3>{openJobs}</h3>
            <small>On this page</small>
          </div>
        </div>

        <div className="admin-jobs-stat-card">
          <div className="admin-jobs-stat-icon orange">
            <CalendarDays size={21} />
          </div>

          <div>
            <span>Draft Jobs</span>
            <h3>{draftJobs}</h3>
            <small>On this page</small>
          </div>
        </div>

        <div className="admin-jobs-stat-card">
          <div className="admin-jobs-stat-icon red">
            <Archive size={21} />
          </div>

          <div>
            <span>Closed Jobs</span>
            <h3>{closedJobs}</h3>
            <small>On this page</small>
          </div>
        </div>
      </div>

      <div className="admin-jobs-content">
        <div className="admin-jobs-content-heading">
          <div>
            <h2>All Job Listings</h2>
            <p>
              Review listings and manage their publication status.
            </p>
          </div>

          <span className="admin-jobs-count">
            {totalJobs} jobs found
          </span>
        </div>

        <div className="admin-jobs-filters">
          <div className="admin-jobs-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search title, company, location..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="admin-jobs-filter-control">
            <Filter size={16} />

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>

              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {formatLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-jobs-filter-control">
            <select
              value={employmentFilter}
              onChange={(event) => {
                setEmploymentFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All employment types</option>

              {employmentTypes.map((type) => (
                <option key={type} value={type}>
                  {formatLabel(type)}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-jobs-filter-control">
            <select
              value={workplaceFilter}
              onChange={(event) => {
                setWorkplaceFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All workplace types</option>

              {workplaceTypes.map((type) => (
                <option key={type} value={type}>
                  {formatLabel(type)}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="admin-jobs-clear-filters"
              onClick={clearFilters}
            >
              <X size={15} />
              Clear
            </button>
          )}
        </div>

        {loading ? (
          <div className="admin-jobs-loading">
            <LoaderCircle size={30} />
            <p>Loading job listings...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="admin-jobs-empty">
            <div>
              <BriefcaseBusiness size={30} />
            </div>

            <h3>No jobs found</h3>

            <p>
              No job listings match your current search or filters.
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="admin-jobs-table-wrapper">
              <table className="admin-jobs-table">
                <thead>
                  <tr>
                    <th>Job Details</th>
                    <th>Company</th>
                    <th>Job Type</th>
                    <th>Salary</th>
                    <th>Posted</th>
                    <th>Status</th>
                    <th>Manage</th>
                  </tr>
                </thead>

                <tbody>
                  {jobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <div className="admin-jobs-title-cell">
                          <strong>{job.title}</strong>

                          <span>
                            <MapPin size={13} />
                            {job.location || "Location not specified"}
                          </span>

                          <small>
                            Posted by {getPosterName(job)}
                          </small>
                        </div>
                      </td>

                      <td>
                        <div className="admin-jobs-company-cell">
                          <Building2 size={16} />
                          {getCompanyName(job)}
                        </div>
                      </td>

                      <td>
                        <div className="admin-jobs-type-cell">
                          <span>
                            {formatLabel(job.employmentType)}
                          </span>

                          <small>
                            {formatLabel(job.workplaceType)}
                          </small>
                        </div>
                      </td>

                      <td>
                        <span className="admin-jobs-salary">
                          {formatSalary(job.salary)}
                        </span>
                      </td>

                      <td>
                        <span className="admin-jobs-date">
                          {formatDate(job.createdAt)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-jobs-status ${job.status}`}
                        >
                          {formatLabel(job.status)}
                        </span>
                      </td>

                      <td>
                        <div className="admin-jobs-actions">
                          <select
                            value={job.status}
                            disabled={
                              updatingJobId === job._id ||
                              archivingJobId === job._id
                            }
                            onChange={(event) =>
                              handleStatusChange(
                                job._id,
                                event.target.value
                              )
                            }
                            aria-label={`Change status for ${job.title}`}
                          >
                            {statusOptions.map((status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {formatLabel(status)}
                              </option>
                            ))}
                          </select>

                          {job.status !== "archived" && (
                            <button
                              type="button"
                              className="admin-jobs-archive-button"
                              title="Archive job"
                              onClick={() => handleArchiveJob(job)}
                              disabled={
                                archivingJobId === job._id ||
                                updatingJobId === job._id
                              }
                            >
                              {archivingJobId === job._id ? (
                                <LoaderCircle
                                  size={16}
                                  className="admin-jobs-spinning"
                                />
                              ) : (
                                <Archive size={16} />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-jobs-mobile-list">
              {jobs.map((job) => (
                <article
                  className="admin-jobs-mobile-card"
                  key={job._id}
                >
                  <div className="admin-jobs-mobile-card-top">
                    <div>
                      <h3>{job.title}</h3>
                      <span>
                        <Building2 size={14} />
                        {getCompanyName(job)}
                      </span>
                    </div>

                    <span
                      className={`admin-jobs-status ${job.status}`}
                    >
                      {formatLabel(job.status)}
                    </span>
                  </div>

                  <div className="admin-jobs-mobile-details">
                    <span>
                      <MapPin size={14} />
                      {job.location || "Location not specified"}
                    </span>

                    <span>
                      <BriefcaseBusiness size={14} />
                      {formatLabel(job.employmentType)}
                    </span>

                    <span>
                      <CalendarDays size={14} />
                      {formatDate(job.createdAt)}
                    </span>
                  </div>

                  <div className="admin-jobs-mobile-actions">
                    <select
                      value={job.status}
                      disabled={
                        updatingJobId === job._id ||
                        archivingJobId === job._id
                      }
                      onChange={(event) =>
                        handleStatusChange(
                          job._id,
                          event.target.value
                        )
                      }
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {formatLabel(status)}
                        </option>
                      ))}
                    </select>

                    {job.status !== "archived" && (
                      <button
                        type="button"
                        onClick={() => handleArchiveJob(job)}
                        disabled={
                          archivingJobId === job._id ||
                          updatingJobId === job._id
                        }
                      >
                        <Archive size={15} />
                        Archive
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="admin-jobs-pagination">
              <span>
                Page {pagination.currentPage || page} of{" "}
                {pagination.totalPages || 1}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                  disabled={page <= 1 || loading}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(
                        pagination.totalPages || 1,
                        current + 1
                      )
                    )
                  }
                  disabled={
                    page >= (pagination.totalPages || 1) ||
                    loading
                  }
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminJobs;