
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMySavedJobs,
  removeSavedJob,
} from "../services/savedJobService";
import "./SavedJobs.css";

const getCompanyName = (job) => {
  if (typeof job?.company === "string") return "Company";
  return job?.company?.name || "Company";
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatEmploymentType = (value) => {
  if (!value) return "Not specified";

  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatSalary = (salary) => {
  if (!salary) return "Salary not specified";

  if (salary.isNegotiable && !salary.min && !salary.max) {
    return "Negotiable";
  }

  const currency = salary.currency || "NGN";

  try {
    const formatter = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });

    const min = Number(salary.min);
    const max = Number(salary.max);

    if (min > 0 && max > 0) {
      return `${formatter.format(min)} - ${formatter.format(max)}`;
    }

    if (min > 0) return `From ${formatter.format(min)}`;
    if (max > 0) return `Up to ${formatter.format(max)}`;
  } catch {
    return "Salary information available";
  }

  return salary.isNegotiable ? "Negotiable" : "Salary not specified";
};

const SavedJobs = ({ onSavedJobsChange }) => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 50,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchSavedJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getMySavedJobs({
        page: pagination.page,
        limit: pagination.limit,
      });

      const records = Array.isArray(response?.savedJobs)
        ? response.savedJobs
        : [];

      setSavedJobs(records);

      setPagination((previous) => ({
        ...previous,
        total: response?.pagination?.total ?? records.length,
        page: response?.pagination?.page ?? previous.page,
        limit: response?.pagination?.limit ?? previous.limit,
        totalPages: response?.pagination?.totalPages ?? 1,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your saved jobs."
      );
      setSavedJobs([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, refreshKey]);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  const filteredJobs = useMemo(() => {
    return savedJobs.filter((savedJob) => {
      const job = savedJob.job;

      if (!job) return false;

      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        job.title?.toLowerCase().includes(searchValue) ||
        getCompanyName(job).toLowerCase().includes(searchValue) ||
        job.location?.toLowerCase().includes(searchValue);

      const isOpen = job.status === "open";

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "open" && isOpen) ||
        (statusFilter === "closed" && !isOpen);

      return matchesSearch && matchesStatus;
    });
  }, [savedJobs, search, statusFilter]);

  const handleRemove = async (savedJobId) => {
    if (!savedJobId || removingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove this job from your saved jobs?"
    );

    if (!confirmed) return;

    setRemovingId(savedJobId);
    setError("");
    setSuccess("");

    try {
      await removeSavedJob(savedJobId);

      setSavedJobs((previous) =>
        previous.filter((item) => item._id !== savedJobId)
      );

      setPagination((previous) => ({
        ...previous,
        total: Math.max(0, previous.total - 1),
      }));

      setSuccess("Job removed from your saved jobs.");
      onSavedJobsChange?.();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to remove this saved job."
      );
    } finally {
      setRemovingId("");
    }
  };

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const changePage = (newPage) => {
    if (
      newPage < 1 ||
      newPage > pagination.totalPages ||
      newPage === pagination.page
    ) {
      return;
    }

    setPagination((previous) => ({
      ...previous,
      page: newPage,
    }));
  };

  return (
    <section className="saved-jobs-page">
      <div className="saved-jobs-heading">
        <div>
          <span className="saved-jobs-eyebrow">YOUR BOOKMARKS</span>
          <h2>Saved jobs</h2>
          <p>
            Keep track of opportunities you are interested in and return to
            them whenever you are ready.
          </p>
        </div>

        <button
          type="button"
          className="saved-jobs-refresh"
          onClick={handleRefresh}
          disabled={loading}
        >
          <span aria-hidden="true">↻</span>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="saved-jobs-summary">
        <div className="saved-jobs-summary-icon">♡</div>
        <div>
          <strong>{pagination.total}</strong>
          <span>Saved opportunities</span>
        </div>
      </div>

      <div className="saved-jobs-toolbar">
        <div className="saved-jobs-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search by job title, company or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          aria-label="Filter saved jobs by availability"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All saved jobs</option>
          <option value="open">Currently open</option>
          <option value="closed">Closed or unavailable</option>
        </select>
      </div>

      {error && (
        <div className="saved-jobs-message error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={handleRefresh}>
            Try again
          </button>
        </div>
      )}

      {success && (
        <div className="saved-jobs-message success" role="status">
          {success}
        </div>
      )}

      {loading ? (
        <div className="saved-jobs-state">
          <div className="saved-jobs-spinner" />
          <h3>Loading your saved jobs</h3>
          <p>Please wait while we retrieve your saved opportunities.</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="saved-jobs-state">
          <div className="saved-jobs-empty-icon">♡</div>
          <h3>
            {savedJobs.length === 0
              ? "You haven't saved any jobs yet"
              : "No matching saved jobs"}
          </h3>
          <p>
            {savedJobs.length === 0
              ? "When you find an opportunity you like, save it here so you can easily return to it."
              : "Try a different search term or change the availability filter."}
          </p>

          {savedJobs.length === 0 && (
            <Link to="/jobs" className="saved-jobs-primary-link">
              Explore available jobs
            </Link>
          )}
        </div>
      ) : (
        <div className="saved-jobs-list">
          {filteredJobs.map((savedJob) => {
            const job = savedJob.job;
            const jobId = job?._id || job?.id;
            const isOpen = job?.status === "open";

            return (
              <article className="saved-job-card" key={savedJob._id}>
                <div className="saved-job-card-top">
                  <div className="saved-job-company-logo">
                    {job.company?.logo ? (
                      <img
                        src={job.company.logo}
                        alt={`${getCompanyName(job)} logo`}
                      />
                    ) : (
                      <span>
                        {getCompanyName(job).charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="saved-job-main-info">
                    <h3>{job.title || "Untitled job"}</h3>
                    <p>{getCompanyName(job)}</p>
                  </div>

                  <span
                    className={`saved-job-status ${
                      isOpen ? "open" : "closed"
                    }`}
                  >
                    {isOpen ? "Open" : "Unavailable"}
                  </span>
                </div>

                <div className="saved-job-metadata">
                  <span>⌖ {job.location || "Location not specified"}</span>
                  <span>
                    ◷ {formatEmploymentType(job.employmentType)}
                  </span>
                  <span>
                    ◎{" "}
                    {job.workplaceType
                      ? job.workplaceType.charAt(0).toUpperCase() +
                        job.workplaceType.slice(1)
                      : "Not specified"}
                  </span>
                </div>

                <div className="saved-job-card-bottom">
                  <div>
                    <strong>{formatSalary(job.salary)}</strong>
                    <span>Saved on {formatDate(savedJob.createdAt)}</span>
                  </div>

                  <div className="saved-job-actions">
                    {jobId ? (
                      <Link
                        to={`/jobs/${jobId}`}
                        className="saved-job-view-button"
                      >
                        View details
                      </Link>
                    ) : (
                      <span className="saved-job-unavailable">
                        Details unavailable
                      </span>
                    )}

                    <button
                      type="button"
                      className="saved-job-remove-button"
                      onClick={() => handleRemove(savedJob._id)}
                      disabled={removingId === savedJob._id}
                    >
                      {removingId === savedJob._id
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && pagination.totalPages > 1 && (
        <div className="saved-jobs-pagination">
          <button
            type="button"
            onClick={() => changePage(pagination.page - 1)}
            disabled={pagination.page <= 1}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            onClick={() => changePage(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
};

export default SavedJobs;
