
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  FileText,
  User,
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Users,
} from "lucide-react";

import {
  getCompanyApplications,
  updateApplicationStatus,
} from "../services/employerDashboardService";

import "./EmployerApplications.css";

const statusOptions = [
  "pending",
  "reviewing",
  "shortlisted",
  "rejected",
  "accepted",
];

const updateableStatuses = [
  "reviewing",
  "shortlisted",
  "rejected",
  "accepted",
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

const getInitials = (name = "") => {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "C"
  );
};

const EmployerApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [selectedStatus, setSelectedStatus] = useState("reviewing");
  const [employerNotes, setEmployerNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchApplications = useCallback(
    async (page = 1, isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");
        setActionError("");

        const params = {
          page,
          limit: pagination.limit,
        };

        if (statusFilter !== "all") {
          params.status = statusFilter;
        }

        const response = await getCompanyApplications(params);

        setApplications(response.applications || []);

        setPagination((previous) => ({
          ...previous,
          ...(response.pagination || {}),
          page: response.pagination?.page || page,
        }));
      } catch (requestError) {
        setError(
          requestError?.response?.data?.message ||
            "Unable to load company applications. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, pagination.limit]
  );

  useEffect(() => {
    fetchApplications(1);
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return applications;

    return applications.filter((application) => {
      const candidateName =
        application.applicant?.name?.toLowerCase() || "";

      const candidateEmail =
        application.applicant?.email?.toLowerCase() || "";

      const jobTitle =
        application.job?.title?.toLowerCase() || "";

      const candidateHeadline =
        application.applicant?.headline?.toLowerCase() || "";

      return (
        candidateName.includes(search) ||
        candidateEmail.includes(search) ||
        jobTitle.includes(search) ||
        candidateHeadline.includes(search)
      );
    });
  }, [applications, searchTerm]);

  const handleStatusFilter = (event) => {
    setStatusFilter(event.target.value);
    setSearchTerm("");
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handleOpenDetails = (application) => {
    setSelectedApplication(application);
    setSelectedStatus(
      updateableStatuses.includes(application.status)
        ? application.status
        : "reviewing"
    );
    setEmployerNotes(application.employerNotes || "");
    setActionError("");
    setSuccessMessage("");
  };

  const handleCloseDetails = () => {
    if (updating) return;

    setSelectedApplication(null);
    setEmployerNotes("");
    setActionError("");
  };

  const handleUpdateStatus = async (event) => {
    event.preventDefault();

    if (!selectedApplication) return;

    if (!updateableStatuses.includes(selectedStatus)) {
      setActionError("Please select a valid application status.");
      return;
    }

    try {
      setUpdating(true);
      setActionError("");
      setSuccessMessage("");

      await updateApplicationStatus(
        selectedApplication._id,
        selectedStatus,
        employerNotes.trim()
      );

      setSuccessMessage("Application updated successfully.");

      await fetchApplications(pagination.page, true);

      setSelectedApplication((previous) =>
        previous
          ? {
              ...previous,
              status: selectedStatus,
              employerNotes: employerNotes.trim(),
            }
          : null
      );
    } catch (requestError) {
      setActionError(
        requestError?.response?.data?.message ||
          "Unable to update this application. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handlePageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === pagination.page
    ) {
      return;
    }

    fetchApplications(nextPage);
  };

  const handleRefresh = () => {
    fetchApplications(pagination.page, true);
  };

  const getStatusCount = (status) => {
    return applications.filter(
      (application) => application.status === status
    ).length;
  };

  return (
    <div className="employer-applications-page">
      <div className="employer-applications-header">
        <div>
          <span className="employer-applications-eyebrow">
            TALENT MANAGEMENT
          </span>

          <h2>Applications</h2>

          <p>
            Review candidates, evaluate applications and manage
            your hiring process.
          </p>
        </div>

        <button
          type="button"
          className="employer-applications-refresh"
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "is-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="employer-application-summary">
        <article className="employer-application-summary-card">
          <div className="application-summary-icon total">
            <Users size={20} />
          </div>
          <div>
            <span>Applications on this page</span>
            <strong>{applications.length}</strong>
          </div>
        </article>

        <article className="employer-application-summary-card">
          <div className="application-summary-icon pending">
            <CalendarDays size={20} />
          </div>
          <div>
            <span>Pending on this page</span>
            <strong>{getStatusCount("pending")}</strong>
          </div>
        </article>

        <article className="employer-application-summary-card">
          <div className="application-summary-icon shortlisted">
            <CheckCircle size={20} />
          </div>
          <div>
            <span>Shortlisted on this page</span>
            <strong>{getStatusCount("shortlisted")}</strong>
          </div>
        </article>
      </div>

      <section className="employer-applications-panel">
        <div className="employer-applications-toolbar">
          <div className="employer-applications-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search candidates or job titles..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

          <select
            className="employer-applications-filter"
            value={statusFilter}
            onChange={handleStatusFilter}
            aria-label="Filter applications by status"
          >
            <option value="all">All applications</option>
            {statusOptions.map((status) => (
              <option value={status} key={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="employer-applications-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button type="button" onClick={handleRefresh}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="employer-applications-loading">
            <div className="employer-applications-spinner" />
            <p>Loading applications...</p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="employer-applications-empty">
            <div className="employer-applications-empty-icon">
              <FileText size={28} />
            </div>

            <h3>
              {searchTerm || statusFilter !== "all"
                ? "No matching applications"
                : "No applications yet"}
            </h3>

            <p>
              {searchTerm || statusFilter !== "all"
                ? "Try changing your search term or application status filter."
                : "Applications submitted for your company's job vacancies will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="employer-applications-table-wrapper">
              <table className="employer-applications-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Applied for</th>
                    <th>Date applied</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((application) => (
                    <tr key={application._id}>
                      <td>
                        <div className="application-candidate-cell">
                          <div className="application-candidate-avatar">
                            {getInitials(
                              application.applicant?.name
                            )}
                          </div>

                          <div>
                            <strong>
                              {application.applicant?.name ||
                                "Unknown candidate"}
                            </strong>

                            <span>
                              {application.applicant?.email ||
                                "Email unavailable"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="application-job-cell">
                          <Briefcase size={15} />
                          <span>
                            {application.job?.title ||
                              "Job unavailable"}
                          </span>
                        </div>
                      </td>

                      <td>
                        {formatDate(application.createdAt)}
                      </td>

                      <td>
                        <span
                          className={`employer-application-status status-${application.status}`}
                        >
                          {formatStatus(application.status)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="application-view-button"
                          onClick={() =>
                            handleOpenDetails(application)
                          }
                        >
                          <Eye size={16} />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="employer-applications-mobile-list">
              {filteredApplications.map((application) => (
                <article
                  className="employer-application-mobile-card"
                  key={application._id}
                >
                  <div className="application-candidate-cell">
                    <div className="application-candidate-avatar">
                      {getInitials(application.applicant?.name)}
                    </div>

                    <div>
                      <strong>
                        {application.applicant?.name ||
                          "Unknown candidate"}
                      </strong>
                      <span>
                        {application.applicant?.email ||
                          "Email unavailable"}
                      </span>
                    </div>
                  </div>

                  <div className="application-mobile-job">
                    <Briefcase size={15} />
                    {application.job?.title || "Job unavailable"}
                  </div>

                  <div className="application-mobile-footer">
                    <span
                      className={`employer-application-status status-${application.status}`}
                    >
                      {formatStatus(application.status)}
                    </span>

                    <button
                      type="button"
                      className="application-view-button"
                      onClick={() =>
                        handleOpenDetails(application)
                      }
                    >
                      <Eye size={16} />
                      Review
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="employer-applications-pagination">
              <span>
                Showing {filteredApplications.length} of{" "}
                {pagination.total} applications
              </span>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                  disabled={pagination.page <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  Page {pagination.page} of{" "}
                  {pagination.totalPages || 1}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                  disabled={
                    pagination.page >= pagination.totalPages
                  }
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedApplication && (
        <div
          className="employer-application-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseDetails();
            }
          }}
        >
          <section
            className="employer-application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
          >
            <div className="employer-application-modal-header">
              <div>
                <span>APPLICATION REVIEW</span>
                <h2 id="application-modal-title">
                  Candidate details
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                disabled={updating}
                aria-label="Close application details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="employer-application-modal-body">
              <div className="application-detail-candidate">
                <div className="application-detail-avatar">
                  {getInitials(
                    selectedApplication.applicant?.name
                  )}
                </div>

                <div>
                  <h3>
                    {selectedApplication.applicant?.name ||
                      "Unknown candidate"}
                  </h3>

                  <p>
                    {selectedApplication.applicant?.headline ||
                      "No professional headline provided"}
                  </p>
                </div>
              </div>

              <div className="application-detail-grid">
                <div>
                  <span>Email address</span>
                  <strong>
                    {selectedApplication.applicant?.email ||
                      "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Phone number</span>
                  <strong>
                    {selectedApplication.applicant?.phone ||
                      "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Applied for</span>
                  <strong>
                    {selectedApplication.job?.title ||
                      "Job unavailable"}
                  </strong>
                </div>

                <div>
                  <span>Date submitted</span>
                  <strong>
                    {formatDate(selectedApplication.createdAt)}
                  </strong>
                </div>
              </div>

              {selectedApplication.applicant?.skills?.length > 0 && (
                <div className="application-detail-section">
                  <h4>Candidate skills</h4>

                  <div className="application-skill-list">
                    {selectedApplication.applicant.skills.map(
                      (skill, index) => (
                        <span key={`${skill}-${index}`}>
                          {skill}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}

              <div className="application-detail-section">
                <h4>Cover letter</h4>

                <div className="application-cover-letter">
                  {selectedApplication.coverLetter?.trim() ||
                    "No cover letter was submitted."}
                </div>
              </div>

              <div className="application-detail-section">
                <h4>Resume</h4>

                {selectedApplication.resumeUrl ? (
                  <a
                    href={selectedApplication.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="application-resume-link"
                  >
                    <FileText size={18} />
                    View submitted resume
                  </a>
                ) : (
                  <p className="application-no-resume">
                    No resume link was submitted with this application.
                  </p>
                )}
              </div>

              <form
                className="application-review-form"
                onSubmit={handleUpdateStatus}
              >
                <div className="application-detail-section">
                  <label htmlFor="application-status">
                    Update application status
                  </label>

                  <select
                    id="application-status"
                    value={selectedStatus}
                    onChange={(event) =>
                      setSelectedStatus(event.target.value)
                    }
                    disabled={updating}
                    required
                  >
                    {updateableStatuses.map((status) => (
                      <option value={status} key={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="application-detail-section">
                  <label htmlFor="employer-notes">
                    Employer notes
                  </label>

                  <textarea
                    id="employer-notes"
                    rows="4"
                    maxLength="2000"
                    placeholder="Add notes about this candidate..."
                    value={employerNotes}
                    onChange={(event) =>
                      setEmployerNotes(event.target.value)
                    }
                    disabled={updating}
                  />

                  <small>
                    Notes will be saved with the application review.
                  </small>
                </div>

                {actionError && (
                  <div
                    className="application-modal-error"
                    role="alert"
                  >
                    <AlertCircle size={17} />
                    {actionError}
                  </div>
                )}

                {successMessage && (
                  <div
                    className="application-modal-success"
                    role="status"
                  >
                    <CheckCircle size={17} />
                    {successMessage}
                  </div>
                )}

                <div className="application-review-actions">
                  <button
                    type="button"
                    className="application-cancel-button"
                    onClick={handleCloseDetails}
                    disabled={updating}
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    className="application-save-button"
                    disabled={updating}
                  >
                    {updating
                      ? "Saving..."
                      : "Save application update"}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default EmployerApplications;
