
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../services/jobService";
import {
  getMySavedJobs,
  saveJob,
  removeSavedJob,
} from "../services/savedJobService";
import { useAuth } from "../context/AuthContext";
import "./FindJobs.css";

const initialFilters = {
  search: "",
  location: "",
  category: "",
  employmentType: "",
  workplaceType: "",
  experienceLevel: "",
  minSalary: "",
  maxSalary: "",
  sort: "newest",
};

const employmentTypes = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "temporary", label: "Temporary" },
];

const workplaceTypes = [
  { value: "onsite", label: "On-site" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
];

const experienceLevels = [
  { value: "entry", label: "Entry level" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid level" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead" },
];

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "salaryHigh", label: "Highest salary" },
  { value: "salaryLow", label: "Lowest salary" },
];

const getPayload = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

const formatSalary = (salary) => {
  if (!salary) return "Salary not specified";

  if (salary.isNegotiable && !salary.min && !salary.max) {
    return "Negotiable";
  }

  const currency = salary.currency || "NGN";

  let formatter;

  try {
    formatter = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
  } catch {
    formatter = new Intl.NumberFormat("en-NG", {
      maximumFractionDigits: 0,
    });
  }

  const min = Number(salary.min);
  const max = Number(salary.max);

  if (min > 0 && max > 0) {
    return `${formatter.format(min)} - ${formatter.format(max)}`;
  }

  if (min > 0) return `From ${formatter.format(min)}`;
  if (max > 0) return `Up to ${formatter.format(max)}`;

  return salary.isNegotiable
    ? "Negotiable"
    : "Salary not specified";
};

const formatDate = (date) => {
  if (!date) return "Recently posted";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently posted";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getJobId = (job) => job?._id || job?.id;

const getCompanyName = (job) => {
  if (typeof job?.company === "string") return "Company";
  return job?.company?.name || "Company";
};

const getCompanyInitial = (job) => {
  return getCompanyName(job).charAt(0).toUpperCase();
};

const FindJobs = ({ onSavedJobsChange }) => {
  const { user } = useAuth();

  const [filters, setFilters] = useState(initialFilters);
  const [jobs, setJobs] = useState([]);

  const [pagination, setPagination] = useState({
    totalJobs: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  // Saved jobs are stored using the saved-job record ID.
  const [savedJobsByJobId, setSavedJobsByJobId] = useState({});
  const [savedJobsLoading, setSavedJobsLoading] = useState(false);
  const [savingJobIds, setSavingJobIds] = useState([]);
  const [saveError, setSaveError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");

  const isJobSeeker = user?.role === "jobSeeker";

  // Load the current user's saved jobs.
  const loadSavedJobs = useCallback(async () => {
    if (!isJobSeeker) {
      setSavedJobsByJobId({});
      return;
    }

    setSavedJobsLoading(true);

    try {
      const response = await getMySavedJobs({
        page: 1,
        limit: 100,
      });

      const payload = getPayload(response);

      const receivedSavedJobs = Array.isArray(payload)
        ? payload
        : payload?.savedJobs || [];

      const savedJobsMap = {};

      receivedSavedJobs.forEach((savedJob) => {
        const jobId =
          savedJob?.job?._id ||
          savedJob?.job?.id ||
          (typeof savedJob?.job === "string"
            ? savedJob.job
            : null);

        if (jobId) {
          savedJobsMap[String(jobId)] = savedJob;
        }
      });

      setSavedJobsByJobId(savedJobsMap);
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
          "Unable to load your saved jobs."
      );
    } finally {
      setSavedJobsLoading(false);
    }
  }, [isJobSeeker]);

  useEffect(() => {
    loadSavedJobs();
  }, [loadSavedJobs]);

  // Load available jobs.
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = {
      page,
      limit: 10,
      sort: filters.sort,
    };

    const filterKeys = [
      "search",
      "location",
      "category",
      "employmentType",
      "workplaceType",
      "experienceLevel",
      "minSalary",
      "maxSalary",
    ];

    filterKeys.forEach((key) => {
      const value = filters[key];

      if (value !== "" && value !== null && value !== undefined) {
        params[key] = value;
      }
    });

    try {
      const response = await getJobs(params);
      const payload = getPayload(response);

      const receivedJobs = Array.isArray(payload)
        ? payload
        : payload?.jobs || payload?.data?.jobs || [];

      const receivedPagination =
        payload?.pagination ||
        payload?.data?.pagination ||
        {};

      setJobs(receivedJobs);

      setPagination({
        totalJobs:
          receivedPagination.totalJobs ??
          receivedPagination.total ??
          receivedJobs.length,
        currentPage:
          receivedPagination.currentPage ??
          receivedPagination.page ??
          page,
        totalPages: receivedPagination.totalPages ?? 1,
        limit: receivedPagination.limit ?? 10,
      });
    } catch (err) {
      setJobs([]);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [filters, page, refreshKey]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchJobs();
    }, 350);

    return () => clearTimeout(timeout);
  }, [fetchJobs]);

  // Save or remove a job.
  const handleToggleSavedJob = async (job) => {
    const jobId = getJobId(job);

    if (!jobId || !isJobSeeker) return;

    const normalizedJobId = String(jobId);

    if (savingJobIds.includes(normalizedJobId)) return;

    setSavingJobIds((current) => [...current, normalizedJobId]);
    setSaveError("");
    setSaveNotice("");

    try {
      const existingSavedJob = savedJobsByJobId[normalizedJobId];

      if (existingSavedJob) {
        if (!existingSavedJob._id) {
          throw new Error(
            "The saved-job record could not be identified. Please refresh and try again."
          );
        }

        await removeSavedJob(existingSavedJob._id);

        setSavedJobsByJobId((current) => {
          const updated = { ...current };
          delete updated[normalizedJobId];
          return updated;
        });

        setSaveNotice("Job removed from your saved jobs.");
      } else {
        await saveJob(jobId);

        // Reload the saved jobs to obtain the saved record ID.
        await loadSavedJobs();

        setSaveNotice("Job successfully added to your saved jobs.");
      }

      onSavedJobsChange?.();
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update your saved jobs. Please try again."
      );

      // Reload saved jobs in case the server completed the action.
      await loadSavedJobs();
    } finally {
      setSavingJobIds((current) =>
        current.filter((id) => id !== normalizedJobId)
      );
    }
  };

  const updateFilter = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPage(1);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setPage(1);
    setRefreshKey((previous) => previous + 1);
  };

  const changePage = (newPage) => {
    if (
      newPage < 1 ||
      newPage > pagination.totalPages ||
      newPage === page
    ) {
      return;
    }

    setPage(newPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([key, value]) => key !== "sort" && value !== ""
  );

  return (
    <div className="find-jobs-page">
      {/* Navigation */}
      <header className="find-jobs-header">
        <div className="find-jobs-header-inner">
          <Link to="/" className="find-jobs-logo">
            taskly<span>.</span>
          </Link>

          <nav className="find-jobs-nav">
            <Link to="/">Home</Link>

            <Link to="/jobs" className="active">
              Find Jobs
            </Link>

            {user ? (
              <Link to="/dashboard">Dashboard</Link>
            ) : (
              <Link to="/login">For Employers</Link>
            )}
          </nav>

          <div className="find-jobs-header-actions">
            {user ? (
              <Link
                to="/dashboard"
                className="find-jobs-dashboard-link"
              >
                My Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="find-jobs-login">
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="find-jobs-register"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="find-jobs-hero">
        <div className="find-jobs-hero-content">
          <span className="find-jobs-eyebrow">
            DISCOVER YOUR NEXT OPPORTUNITY
          </span>

          <h1>
            Find a job that
            <br />
            <span>moves you forward.</span>
          </h1>

          <p>
            Explore opportunities from companies looking for talented
            people like you. Your next career move starts here.
          </p>

          <form
            className="find-jobs-search-form"
            onSubmit={handleSearchSubmit}
          >
            <div className="find-jobs-search-field">
              <span className="search-field-icon">⌕</span>

              <input
                type="text"
                placeholder="Job title, keyword or skill"
                value={filters.search}
                onChange={(event) =>
                  updateFilter("search", event.target.value)
                }
              />
            </div>

            <div className="find-jobs-search-field location-search-field">
              <span className="search-field-icon">⌖</span>

              <input
                type="text"
                placeholder="Location"
                value={filters.location}
                onChange={(event) =>
                  updateFilter("location", event.target.value)
                }
              />
            </div>

            <button
              type="submit"
              className="find-jobs-search-button"
            >
              Search Jobs
            </button>
          </form>
        </div>
      </section>

      {/* Main content */}
      <main className="find-jobs-main">
        <div className="find-jobs-content-heading">
          <div>
            <span className="find-jobs-section-label">
              CAREER OPPORTUNITIES
            </span>

            <h2>Explore available jobs</h2>

            <p>
              Find opportunities that match your skills and career goals.
            </p>
          </div>

          <div className="find-jobs-results-count">
            {loading
              ? "Loading opportunities..."
              : `${pagination.totalJobs} jobs found`}
          </div>
        </div>

        <div className="find-jobs-layout">
          {/* Filters sidebar */}
          <aside className="find-jobs-filters">
            <div className="filters-heading">
              <div>
                <h3>Filters</h3>
                <p>Refine your search</p>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="clear-filters-button"
              >
                Clear all
              </button>
            </div>

            <div className="filter-group">
              <label htmlFor="category">Job category</label>

              <input
                id="category"
                type="text"
                placeholder="e.g. Technology"
                value={filters.category}
                onChange={(event) =>
                  updateFilter("category", event.target.value)
                }
              />
            </div>

            <div className="filter-group">
              <label htmlFor="employmentType">Employment type</label>

              <select
                id="employmentType"
                value={filters.employmentType}
                onChange={(event) =>
                  updateFilter("employmentType", event.target.value)
                }
              >
                <option value="">All employment types</option>

                {employmentTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="workplaceType">Workplace type</label>

              <select
                id="workplaceType"
                value={filters.workplaceType}
                onChange={(event) =>
                  updateFilter("workplaceType", event.target.value)
                }
              >
                <option value="">All workplace types</option>

                {workplaceTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="experienceLevel">Experience level</label>

              <select
                id="experienceLevel"
                value={filters.experienceLevel}
                onChange={(event) =>
                  updateFilter("experienceLevel", event.target.value)
                }
              >
                <option value="">All experience levels</option>

                {experienceLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Salary range</label>

              <div className="salary-filter-inputs">
                <input
                  type="number"
                  min="0"
                  placeholder="Minimum"
                  aria-label="Minimum salary"
                  value={filters.minSalary}
                  onChange={(event) =>
                    updateFilter("minSalary", event.target.value)
                  }
                />

                <span>–</span>

                <input
                  type="number"
                  min="0"
                  placeholder="Maximum"
                  aria-label="Maximum salary"
                  value={filters.maxSalary}
                  onChange={(event) =>
                    updateFilter("maxSalary", event.target.value)
                  }
                />
              </div>

              <small>Enter amounts in the job's currency.</small>
            </div>

            <button
              type="button"
              className="apply-filters-button"
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
            >
              Apply filters
            </button>
          </aside>

          {/* Job listings */}
          <section className="find-jobs-listings">
            <div className="find-jobs-listings-toolbar">
              <div>
                <strong>Job listings</strong>

                <span>
                  {loading
                    ? "Fetching jobs..."
                    : `Showing ${jobs.length} of ${pagination.totalJobs}`}
                </span>
              </div>

              <div className="sort-control">
                <label htmlFor="sortJobs">Sort by:</label>

                <select
                  id="sortJobs"
                  value={filters.sort}
                  onChange={(event) =>
                    updateFilter("sort", event.target.value)
                  }
                >
                  {sortOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {saveError && (
              <div className="find-jobs-save-message error" role="alert">
                {saveError}
                <button
                  type="button"
                  onClick={() => setSaveError("")}
                  aria-label="Dismiss error"
                >
                  ×
                </button>
              </div>
            )}

            {saveNotice && (
              <div className="find-jobs-save-message success" role="status">
                {saveNotice}
                <button
                  type="button"
                  onClick={() => setSaveNotice("")}
                  aria-label="Dismiss message"
                >
                  ×
                </button>
              </div>
            )}

            {loading && (
              <div className="jobs-loading-state">
                <div className="jobs-spinner"></div>
                <h3>Finding opportunities for you</h3>
                <p>Please wait while we load available jobs.</p>
              </div>
            )}

            {!loading && error && (
              <div className="jobs-error-state">
                <div className="jobs-state-icon">!</div>
                <h3>We couldn't load the jobs</h3>
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() =>
                    setRefreshKey((previous) => previous + 1)
                  }
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && jobs.length === 0 && (
              <div className="jobs-empty-state">
                <div className="jobs-state-icon">⌕</div>
                <h3>No jobs found</h3>
                <p>
                  We couldn't find any vacancies matching your search.
                  Try changing your search terms or filters.
                </p>

                {hasActiveFilters && (
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {!loading && !error && jobs.length > 0 && (
              <div className="jobs-list">
                {jobs.map((job) => {
                  const jobId = getJobId(job);
                  const normalizedJobId = String(jobId || "");

                  const savedJob =
                    savedJobsByJobId[normalizedJobId];

                  const isSaved = Boolean(savedJob);

                  const isSaving = savingJobIds.includes(
                    normalizedJobId
                  );

                  return (
                    <article
                      className="find-job-card"
                      key={jobId || job.title}
                    >
                      <div className="find-job-card-top">
                        <div className="find-job-company-logo">
                          {job.company?.logo ? (
                            <img
                              src={job.company.logo}
                              alt={`${getCompanyName(job)} logo`}
                            />
                          ) : (
                            <span>{getCompanyInitial(job)}</span>
                          )}
                        </div>

                        <div className="find-job-main-info">
                          <h3>{job.title}</h3>
                          <p className="find-job-company-name">
                            {getCompanyName(job)}
                          </p>
                        </div>

                        {job.isFeatured && (
                          <span className="featured-job-label">
                            Featured
                          </span>
                        )}
                      </div>

                      <div className="find-job-metadata">
                        <span>
                          <span className="metadata-symbol">⌖</span>
                          {job.location || "Location not specified"}
                        </span>

                        <span>
                          <span className="metadata-symbol">◷</span>
                          {job.employmentType
                            ?.replace("-", " ")
                            .replace(/\b\w/g, (letter) =>
                              letter.toUpperCase()
                            ) || "Not specified"}
                        </span>

                        <span>
                          <span className="metadata-symbol">◎</span>
                          {job.workplaceType
                            ? job.workplaceType.charAt(0).toUpperCase() +
                              job.workplaceType.slice(1)
                            : "Not specified"}
                        </span>

                        <span>
                          <span className="metadata-symbol">◇</span>
                          {job.experienceLevel
                            ? job.experienceLevel.toUpperCase()
                            : "Not specified"}
                        </span>
                      </div>

                      <div className="find-job-description">
                        {job.description
                          ? `${job.description.slice(0, 190)}${
                              job.description.length > 190 ? "..." : ""
                            }`
                          : "No job description provided."}
                      </div>

                      {Array.isArray(job.skills) &&
                        job.skills.length > 0 && (
                          <div className="find-job-skills">
                            {job.skills.slice(0, 5).map((skill, index) => (
                              <span key={`${skill}-${index}`}>
                                {skill}
                              </span>
                            ))}

                            {job.skills.length > 5 && (
                              <span>
                                +{job.skills.length - 5} more
                              </span>
                            )}
                          </div>
                        )}

                      <div className="find-job-card-bottom">
                        <div className="find-job-salary">
                          <strong>{formatSalary(job.salary)}</strong>
                          <span>Salary information</span>
                        </div>

                        <div className="find-job-posted">
                          <span>Posted</span>
                          <strong>{formatDate(job.createdAt)}</strong>
                        </div>

                        <div className="find-job-card-action">
                          {isJobSeeker && jobId && (
                            <button
                              type="button"
                              className={`find-job-save-button ${
                                isSaved ? "is-saved" : ""
                              }`}
                              onClick={() => handleToggleSavedJob(job)}
                              disabled={
                                isSaving ||
                                savedJobsLoading
                              }
                              aria-label={
                                isSaved
                                  ? `Remove ${job.title} from saved jobs`
                                  : `Save ${job.title}`
                              }
                              style={{
                                minHeight: "40px",
                                padding: "0 14px",
                                borderRadius: "8px",
                                border: isSaved
                                  ? "1px solid #477bff"
                                  : "1px solid #dce4f1",
                                background: isSaved
                                  ? "#edf3ff"
                                  : "#ffffff",
                                color: "#477bff",
                                fontSize: "12px",
                                fontWeight: 700,
                                cursor: isSaving ? "wait" : "pointer",
                                opacity: isSaving ? 0.65 : 1,
                              }}
                            >
                              {isSaving
                                ? "Please wait..."
                                : isSaved
                                  ? "♥ Saved"
                                  : "♡ Save job"}
                            </button>
                          )}

                          {!user && jobId && (
                            <Link
                              to="/login"
                              state={{ from: "/jobs" }}
                              className="find-job-save-button"
                              style={{
                                minHeight: "40px",
                                padding: "0 14px",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: "8px",
                                border: "1px solid #dce4f1",
                                color: "#477bff",
                                fontSize: "12px",
                                fontWeight: 700,
                                textDecoration: "none",
                              }}
                            >
                              Sign in to save
                            </Link>
                          )}

                          {jobId ? (
                            <Link
                              to={`/jobs/${jobId}`}
                              className="find-job-view-button"
                              state={{ job }}
                            >
                              View details
                            </Link>
                          ) : (
                            <span className="find-job-view-button unavailable">
                              Details unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {!loading &&
              !error &&
              jobs.length > 0 &&
              pagination.totalPages > 1 && (
                <div className="find-jobs-pagination">
                  <button
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>

                  <div className="pagination-pages">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, index) => index + 1
                    )
                      .filter(
                        (pageNumber) =>
                          pageNumber === 1 ||
                          pageNumber === pagination.totalPages ||
                          Math.abs(pageNumber - page) <= 1
                      )
                      .map((pageNumber, index, visiblePages) => (
                        <span
                          className="pagination-page-wrapper"
                          key={pageNumber}
                        >
                          {index > 0 &&
                            pageNumber -
                              visiblePages[index - 1] >
                              1 && (
                              <span className="pagination-ellipsis">
                                ...
                              </span>
                            )}

                          <button
                            type="button"
                            className={
                              pageNumber === page ? "current" : ""
                            }
                            onClick={() => changePage(pageNumber)}
                          >
                            {pageNumber}
                          </button>
                        </span>
                      ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={page >= pagination.totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="find-jobs-footer">
        <div className="find-jobs-footer-inner">
          <Link to="/" className="find-jobs-logo footer-logo">
            taskly<span>.</span>
          </Link>

          <p>Your next opportunity starts here.</p>

          <div className="find-jobs-footer-links">
            <Link to="/">Home</Link>
            <Link to="/jobs">Find Jobs</Link>
            <Link to="/register">Create Account</Link>
          </div>

          <span className="find-jobs-copyright">
            © {new Date().getFullYear()} Taskly. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default FindJobs;
