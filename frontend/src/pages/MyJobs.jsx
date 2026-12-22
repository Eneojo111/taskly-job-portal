
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getMyJobs,
  updateJobStatus,
  archiveJob,
} from "../services/employerJobService";
import "./MyJobs.css";

const statusOptions = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "draft", label: "Draft" },
  { value: "closed", label: "Closed" },
  { value: "archived", label: "Archived" },
];

const formatStatus = (status = "") => {
  return status
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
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

const formatSalary = (salary) => {
  if (!salary) return "Salary not specified";

  const currency = salary.currency || "NGN";

  if (salary.isNegotiable) {
    return "Negotiable";
  }

  if (salary.min != null && salary.max != null) {
    return `${currency} ${Number(salary.min).toLocaleString()} - ${Number(
      salary.max
    ).toLocaleString()}`;
  }

  if (salary.min != null) {
    return `From ${currency} ${Number(salary.min).toLocaleString()}`;
  }

  if (salary.max != null) {
    return `Up to ${currency} ${Number(salary.max).toLocaleString()}`;
  }

  return "Salary not specified";
};

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    totalJobs: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingJobId, setProcessingJobId] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const fetchJobs = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    setActionMessage("");
    setActionError("");

    try {
      const response = await getMyJobs({
        search,
        status,
        page,
        limit: 10,
        sort: "newest",
      });

      setJobs(response.jobs || []);
      setPagination(
        response.pagination || {
          totalJobs: 0,
          currentPage: page,
          totalPages: 1,
          limit: 10,
        }
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Unable to load your jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchJobs(1);
  }, [fetchJobs, refreshKey]);

  const handleSearch = (event) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
  };

  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.currentPage
    ) {
      return;
    }

    fetchJobs(page);
  };

  const handleStatusUpdate = async (job, nextStatus) => {
    const confirmationMessages = {
      open: `Publish "${job.title}"? This will make the vacancy visible to job seekers.`,
      closed: `Close "${job.title}"? Job seekers will no longer be able to apply.`,
      draft: `Move "${job.title}" back to draft?`,
    };

    const confirmed = window.confirm(
      confirmationMessages[nextStatus] ||
        `Change this job's status to ${nextStatus}?`
    );

    if (!confirmed) return;

    setProcessingJobId(job._id);
    setActionMessage("");
    setActionError("");

    try {
      await updateJobStatus(job._id, nextStatus);

      setActionMessage(
        `"${job.title}" status updated to ${formatStatus(nextStatus)}.`
      );

      await fetchJobs(pagination.currentPage);
    } catch (requestError) {
      setActionError(
        requestError?.response?.data?.message ||
          "Unable to update this job. Please try again."
      );
    } finally {
      setProcessingJobId("");
    }
  };

  const handleArchive = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${job.title}"?`
    );

    if (!confirmed) return;

    setProcessingJobId(job._id);
    setActionMessage("");
    setActionError("");

    try {
      await archiveJob(job._id);

      setActionMessage(`"${job.title}" has been archived.`);

      const nextPage =
        jobs.length === 1 && pagination.currentPage > 1
          ? pagination.currentPage - 1
          : pagination.currentPage;

      await fetchJobs(nextPage);
    } catch (requestError) {
      setActionError(
        requestError?.response?.data?.message ||
          "Unable to archive this job. Please try again."
      );
    } finally {
      setProcessingJobId("");
    }
  };

  const pageStats = useMemo(() => {
    return {
      open: jobs.filter((job) => job.status === "open").length,
      draft: jobs.filter((job) => job.status === "draft").length,
      closed: jobs.filter((job) => job.status === "closed").length,
      archived: jobs.filter((job) => job.status === "archived").length,
    };
  }, [jobs]);

  const renderJobActions = (job) => {
    const isProcessing = processingJobId === job._id;

    return (
      <div className="my-jobs-actions">
        <a
          className="my-jobs-action-button edit"
          href={`/dashboard/jobs/${job._id}/edit`}
          onClick={(event) => {
            event.preventDefault();
            window.dispatchEvent(
              new CustomEvent("taskly-edit-job", {
                detail: { jobId: job._id },
              })
            );
          }}
        >
          Edit
        </a>

        {job.status === "draft" && (
          <button
            type="button"
            className="my-jobs-action-button publish"
            disabled={isProcessing}
            onClick={() => handleStatusUpdate(job, "open")}
          >
            Publish
          </button>
        )}

        {job.status === "open" && (
          <button
            type="button"
            className="my-jobs-action-button close"
            disabled={isProcessing}
            onClick={() => handleStatusUpdate(job, "closed")}
          >
            Close
          </button>
        )}

        {job.status === "closed" && (
          <button
            type="button"
            className="my-jobs-action-button publish"
            disabled={isProcessing}
            onClick={() => handleStatusUpdate(job, "open")}
          >
            Reopen
          </button>
        )}

        {job.status !== "archived" && (
          <button
            type="button"
            className="my-jobs-action-button archive"
            disabled={isProcessing}
            onClick={() => handleArchive(job)}
          >
            Archive
          </button>
        )}

        {isProcessing && (
          <span className="my-jobs-processing">Updating...</span>
        )}
      </div>
    );
  };

  return (
    <div className="my-jobs-page">
      <div className="my-jobs-header">
        <div>
          <span className="my-jobs-eyebrow">EMPLOYER WORKSPACE</span>
          <h2>Manage your jobs</h2>
          <p>
            View, organise and manage the vacancies your company has
            posted on Taskly.
          </p>
        </div>

        <button
          type="button"
          className="my-jobs-primary-button"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("taskly-create-job"))
          }
        >
          <span>+</span>
          Post a job
        </button>
      </div>

      <div className="my-jobs-stats">
        <article className="my-jobs-stat-card">
          <span className="my-jobs-stat-icon total">▤</span>
          <div>
            <span>Total jobs on this page</span>
            <strong>{loading ? "…" : jobs.length}</strong>
          </div>
        </article>

        <article className="my-jobs-stat-card">
          <span className="my-jobs-stat-icon open">●</span>
          <div>
            <span>Open</span>
            <strong>{loading ? "…" : pageStats.open}</strong>
          </div>
        </article>

        <article className="my-jobs-stat-card">
          <span className="my-jobs-stat-icon draft">◷</span>
          <div>
            <span>Drafts</span>
            <strong>{loading ? "…" : pageStats.draft}</strong>
          </div>
        </article>

        <article className="my-jobs-stat-card">
          <span className="my-jobs-stat-icon closed">✓</span>
          <div>
            <span>Closed / Archived</span>
            <strong>
              {loading
                ? "…"
                : pageStats.closed + pageStats.archived}
            </strong>
          </div>
        </article>
      </div>

      <section className="my-jobs-panel">
        <div className="my-jobs-panel-heading">
          <div>
            <h3>Your vacancies</h3>
            <p>
              {pagination.totalJobs} job
              {pagination.totalJobs === 1 ? "" : "s"} found
            </p>
          </div>

          <button
            type="button"
            className="my-jobs-refresh-button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        <form className="my-jobs-filters" onSubmit={handleSearch}>
          <div className="my-jobs-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search job titles..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <select
            value={status}
            onChange={handleStatusChange}
            aria-label="Filter jobs by status"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button type="submit" className="my-jobs-search-button">
            Search
          </button>
        </form>

        {actionMessage && (
          <div className="my-jobs-success" role="status">
            {actionMessage}
          </div>
        )}

        {actionError && (
          <div className="my-jobs-error" role="alert">
            {actionError}
          </div>
        )}

        {error && (
          <div className="my-jobs-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="my-jobs-loading">
            <span className="my-jobs-spinner" />
            <p>Loading your vacancies...</p>
          </div>
        ) : !error && jobs.length === 0 ? (
          <div className="my-jobs-empty">
            <div className="my-jobs-empty-icon">▤</div>
            <h3>No jobs found</h3>
            <p>
              {search || status
                ? "Try changing your search or status filter."
                : "You haven't posted any jobs yet. Create your first vacancy to get started."}
            </p>

            {search || status ? (
              <button
                type="button"
                className="my-jobs-primary-button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setStatus("");
                }}
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                className="my-jobs-primary-button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("taskly-create-job")
                  )
                }
              >
                + Post your first job
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="my-jobs-list">
              {jobs.map((job) => (
                <article className="my-job-card" key={job._id}>
                  <div className="my-job-main">
                    <div className="my-job-company-logo">
                      {job.company?.logo ? (
                        <img
                          src={job.company.logo}
                          alt={`${job.company?.name || "Company"} logo`}
                        />
                      ) : (
                        <span>
                          {(job.company?.name || "T")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="my-job-information">
                      <div className="my-job-title-row">
                        <h4>{job.title}</h4>
                        <span
                          className={`my-job-status status-${job.status}`}
                        >
                          {formatStatus(job.status)}
                        </span>
                      </div>

                      <p className="my-job-company">
                        {job.company?.name || "Your company"}
                      </p>

                      <div className="my-job-meta">
                        <span>⌖ {job.location || "Location not specified"}</span>
                        <span>
                          ◷ {formatStatus(job.employmentType || "")}
                        </span>
                        <span>
                          {formatStatus(job.workplaceType || "")}
                        </span>
                      </div>

                      <div className="my-job-footer">
                        <span>{formatSalary(job.salary)}</span>
                        <span>Posted {formatDate(job.createdAt)}</span>
                        {job.applicationDeadline && (
                          <span>
                            Deadline {formatDate(job.applicationDeadline)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {renderJobActions(job)}
                </article>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="my-jobs-pagination">
                <span>
                  Page {pagination.currentPage} of{" "}
                  {pagination.totalPages}
                </span>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      handlePageChange(pagination.currentPage - 1)
                    }
                    disabled={pagination.currentPage <= 1}
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handlePageChange(pagination.currentPage + 1)
                    }
                    disabled={
                      pagination.currentPage >= pagination.totalPages
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default MyJobs;
