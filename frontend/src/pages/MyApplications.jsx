import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyApplications,
  withdrawApplication,
} from "../services/applicationService";
import "./MyApplications.css";

const statusOptions = [
  "all",
  "pending",
  "reviewing",
  "shortlisted",
  "accepted",
  "rejected",
  "withdrawn",
];

const formatStatus = (status = "pending") =>
  status
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getJob = (application) => application?.job || {};

const getCompanyName = (job) => {
  if (typeof job.company === "string") return "Company";
  return job.company?.name || "Company not specified";
};

const getCompanyLogo = (job) => {
  if (typeof job.company === "object") {
    return job.company?.logo || "";
  }

  return "";
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [withdrawingId, setWithdrawingId] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  const loadApplications = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getMyApplications({
        page,
        limit: 10,
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
      });

      setApplications(response.applications || []);

      setPagination({
        total: response.pagination?.total ?? response.applications?.length ?? 0,
        page: response.pagination?.page ?? page,
        limit: response.pagination?.limit ?? 10,
        totalPages: response.pagination?.totalPages ?? 1,
      });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Unable to load your applications. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const filteredApplications = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return applications;

    return applications.filter((application) => {
      const job = getJob(application);
      const title = job.title || "";
      const company = getCompanyName(job);

      return (
        title.toLowerCase().includes(searchTerm) ||
        company.toLowerCase().includes(searchTerm)
      );
    });
  }, [applications, search]);

  const statusCounts = useMemo(() => {
    return applications.reduce(
      (counts, application) => {
        const status = application.status || "pending";
        counts[status] = (counts[status] || 0) + 1;
        return counts;
      },
      {}
    );
  }, [applications]);

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleWithdraw = async (application) => {
    const job = getJob(application);
    const jobTitle = job.title || "this position";

    const confirmed = window.confirm(
      `Are you sure you want to withdraw your application for ${jobTitle}?`
    );

    if (!confirmed) return;

    try {
      setWithdrawingId(application._id);
      setActionError("");

      await withdrawApplication(application._id);

      setSelectedApplication(null);
      await loadApplications(true);
    } catch (requestError) {
      setActionError(
        requestError?.response?.data?.message ||
          "Unable to withdraw this application. Please try again."
      );
    } finally {
      setWithdrawingId("");
    }
  };

  const canWithdraw = (status) =>
    !["accepted", "rejected", "withdrawn"].includes(
      String(status || "pending").toLowerCase()
    );

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    setPage(nextPage);
  };

  return (
    <section className="my-applications-page">
      <div className="my-applications-heading">
        <div>
          <span className="my-applications-eyebrow">
            YOUR JOB SEARCH
          </span>
          <h2>My applications</h2>
          <p>
            Track your submitted applications and stay updated on your
            progress.
          </p>
        </div>

        <button
          type="button"
          className="applications-refresh-button"
          onClick={() => loadApplications(true)}
          disabled={loading || refreshing}
        >
          <span aria-hidden="true">↻</span>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="applications-summary-grid">
        <article className="applications-summary-card">
          <span className="applications-summary-icon">▤</span>
          <div>
            <span>Total applications</span>
            <strong>{pagination.total}</strong>
          </div>
        </article>

        <article className="applications-summary-card">
          <span className="applications-summary-icon reviewing">◷</span>
          <div>
            <span>Under review</span>
            <strong>{statusCounts.reviewing || 0}</strong>
          </div>
        </article>

        <article className="applications-summary-card">
          <span className="applications-summary-icon shortlisted">✦</span>
          <div>
            <span>Shortlisted</span>
            <strong>{statusCounts.shortlisted || 0}</strong>
          </div>
        </article>

        <article className="applications-summary-card">
          <span className="applications-summary-icon accepted">✓</span>
          <div>
            <span>Accepted</span>
            <strong>{statusCounts.accepted || 0}</strong>
          </div>
        </article>
      </div>

      <div className="applications-toolbar">
        <div className="applications-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search by job title or company..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search applications"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => handleStatusChange(event.target.value)}
          aria-label="Filter applications by status"
        >
          {statusOptions.map((status) => (
            <option value={status} key={status}>
              {status === "all" ? "All statuses" : formatStatus(status)}
            </option>
          ))}
        </select>
      </div>

      {actionError && (
        <div className="applications-error" role="alert">
          {actionError}
        </div>
      )}

      {error && (
        <div className="applications-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => loadApplications()}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="applications-state">
          <div className="applications-spinner" />
          <p>Loading your applications...</p>
        </div>
      ) : !error && filteredApplications.length === 0 ? (
        <div className="applications-empty-state">
          <div className="applications-empty-icon">▤</div>
          <h3>
            {search || statusFilter !== "all"
              ? "No matching applications"
              : "You haven't applied for any jobs yet"}
          </h3>
          <p>
            {search || statusFilter !== "all"
              ? "Try changing your search or status filter."
              : "When you apply for jobs on Taskly, they will appear here so you can track their progress."}
          </p>
          {!search && statusFilter === "all" && (
            <Link to="/jobs" className="applications-primary-link">
              Explore available jobs
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="applications-list">
            {filteredApplications.map((application) => {
              const job = getJob(application);
              const companyName = getCompanyName(job);
              const logo = getCompanyLogo(job);
              const status = application.status || "pending";
              const jobId =
                typeof application.job === "object"
                  ? application.job?._id
                  : application.job;

              return (
                <article
                  className="application-card"
                  key={application._id}
                >
                  <div className="application-card-main">
                    <div className="application-company-logo">
                      {logo ? (
                        <img src={logo} alt={`${companyName} logo`} />
                      ) : (
                        <span>
                          {companyName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="application-job-info">
                      <h3>{job.title || "Job title unavailable"}</h3>
                      <p>{companyName}</p>

                      <div className="application-meta">
                        {job.location && (
                          <span>
                            <span aria-hidden="true">⌖</span>
                            {job.location}
                          </span>
                        )}

                        {job.employmentType && (
                          <span>
                            <span aria-hidden="true">◷</span>
                            {formatStatus(job.employmentType)}
                          </span>
                        )}

                        <span>
                          Applied {formatDate(application.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="application-card-actions">
                    <span
                      className={`application-status status-${String(status)
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")}`}
                    >
                      {formatStatus(status)}
                    </span>

                    <div className="application-action-buttons">
                      <button
                        type="button"
                        className="application-details-button"
                        onClick={() => setSelectedApplication(application)}
                      >
                        View application
                      </button>

                      {jobId && (
                        <Link
                          to={`/jobs/${jobId}`}
                          className="application-job-link"
                        >
                          View job
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="applications-pagination">
            <span>
              Showing {filteredApplications.length} of {pagination.total}{" "}
              applications
            </span>

            <div>
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                Previous
              </button>

              <span>
                Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
              </span>

              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= pagination.totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {selectedApplication && (
        <div
          className="application-modal-backdrop"
          onClick={() => setSelectedApplication(null)}
          role="presentation"
        >
          <section
            className="application-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="application-modal-heading">
              <div>
                <span>APPLICATION DETAILS</span>
                <h3 id="application-modal-title">
                  {getJob(selectedApplication).title ||
                    "Your application"}
                </h3>
              </div>

              <button
                type="button"
                className="application-modal-close"
                onClick={() => setSelectedApplication(null)}
                aria-label="Close application details"
              >
                ×
              </button>
            </div>

            <div className="application-modal-content">
              <div className="application-detail-row">
                <span>Company</span>
                <strong>{getCompanyName(getJob(selectedApplication))}</strong>
              </div>

              <div className="application-detail-row">
                <span>Date applied</span>
                <strong>{formatDate(selectedApplication.createdAt)}</strong>
              </div>

              <div className="application-detail-row">
                <span>Current status</span>
                <strong>
                  {formatStatus(selectedApplication.status)}
                </strong>
              </div>

              <div className="application-detail-block">
                <span>Your cover letter</span>
                <p>
                  {selectedApplication.coverLetter?.trim() ||
                    "No cover letter was submitted with this application."}
                </p>
              </div>

              {selectedApplication.resumeUrl && (
                <div className="application-detail-block">
                  <span>Submitted resume</span>
                  <a
                    href={selectedApplication.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View submitted resume
                  </a>
                </div>
              )}

              {selectedApplication.employerNotes && (
                <div className="application-detail-block">
                  <span>Employer notes</span>
                  <p>{selectedApplication.employerNotes}</p>
                </div>
              )}
            </div>

            <div className="application-modal-footer">
              {canWithdraw(selectedApplication.status) && (
                <button
                  type="button"
                  className="application-withdraw-button"
                  onClick={() => handleWithdraw(selectedApplication)}
                  disabled={withdrawingId === selectedApplication._id}
                >
                  {withdrawingId === selectedApplication._id
                    ? "Withdrawing..."
                    : "Withdraw application"}
                </button>
              )}

              <button
                type="button"
                className="application-modal-done"
                onClick={() => setSelectedApplication(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
};

export default MyApplications;