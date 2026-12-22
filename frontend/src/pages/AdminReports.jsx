import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Search,
  RefreshCw,
  Eye,
  X,
  FileWarning,
  Clock,
  CheckCircle,
  XCircle,
  ShieldAlert,
  UserRound,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MessageSquare,
  Filter,
  ExternalLink,
} from "lucide-react";

import {
  getAdminReports,
  getAdminReportById,
  updateAdminReportStatus,
} from "../services/adminReportService";

import "./AdminReports.css";

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "underReview", label: "Under review" },
  { value: "resolved", label: "Resolved" },
  { value: "dismissed", label: "Dismissed" },
];

const targetOptions = [
  { value: "all", label: "All report types" },
  { value: "user", label: "User reports" },
  { value: "job", label: "Job reports" },
  { value: "company", label: "Company reports" },
];

const statusLabels = {
  pending: "Pending",
  underReview: "Under review",
  resolved: "Resolved",
  dismissed: "Dismissed",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";
};

const getTargetIcon = (targetType) => {
  if (targetType === "user") return UserRound;
  if (targetType === "company") return Building2;
  return BriefcaseBusiness;
};

const getTargetName = (report) => {
  const details = report?.targetDetails;

  if (!details) {
    return "Reported item unavailable";
  }

  if (report.targetType === "user") {
    return details.name || details.email || "Unknown user";
  }

  if (report.targetType === "job") {
    return details.title || "Unknown job";
  }

  if (report.targetType === "company") {
    return details.name || "Unknown company";
  }

  return "Unknown item";
};

const getTargetSubtitle = (report) => {
  const details = report?.targetDetails;

  if (!details) return "The reported item may have been removed.";

  if (report.targetType === "user") {
    return [details.email, details.role]
      .filter(Boolean)
      .join(" • ");
  }

  if (report.targetType === "job") {
    return [details.company?.name, details.location]
      .filter(Boolean)
      .join(" • ");
  }

  if (report.targetType === "company") {
    return [details.industry, details.location]
      .filter(Boolean)
      .join(" • ");
  }

  return "";
};

function AdminReports() {
  const [reports, setReports] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    underReview: 0,
    resolved: 0,
    dismissed: 0,
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [targetFilter, setTargetFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const fetchReports = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getAdminReports({
          page: currentPage,
          limit: 10,
          search: search.trim(),
          status: statusFilter,
          targetType: targetFilter,
        });

        setReports(response.reports || []);

        setStatistics({
          total: response.statistics?.total || 0,
          pending: response.statistics?.pending || 0,
          underReview: response.statistics?.underReview || 0,
          resolved: response.statistics?.resolved || 0,
          dismissed: response.statistics?.dismissed || 0,
        });

        setPagination(
          response.pagination || {
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 1,
          }
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load reports. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [currentPage, search, statusFilter, targetFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchReports]);

  const openReportDetails = async (reportId) => {
    try {
      setDetailsLoading(true);
      setError("");

      const response = await getAdminReportById(reportId);
      const report = response.report;

      setSelectedReport(report);
      setNewStatus(report.status || "pending");
      setAdminNotes(report.adminNotes || "");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load report details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeReportDetails = () => {
    if (updating) return;

    setSelectedReport(null);
    setNewStatus("");
    setAdminNotes("");
  };

  const handleUpdateStatus = async (event) => {
    event.preventDefault();

    if (!selectedReport || !newStatus) return;

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const response = await updateAdminReportStatus(
        selectedReport._id,
        newStatus,
        adminNotes
      );

      setSelectedReport(response.report);
      setNewStatus(response.report.status);
      setAdminNotes(response.report.adminNotes || "");

      setSuccess("Report updated successfully.");

      await fetchReports(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update report. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === currentPage
    ) {
      return;
    }

    setCurrentPage(page);
  };

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages || 1;
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(total, currentPage + 2);

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  }, [currentPage, pagination.totalPages]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  return (
    <div className="admin-reports">
      <div className="admin-reports-header">
        <div>
          <div className="admin-reports-eyebrow">
            <ShieldAlert size={15} />
            TASKLY ADMINISTRATION
          </div>

          <h1>Reports Management</h1>

          <p>
            Review submitted reports and manage reported
            users, jobs and companies across Taskly.
          </p>
        </div>

        <button
          type="button"
          className="admin-reports-refresh"
          onClick={() => fetchReports(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "admin-reports-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {(error || success) && (
        <div
          className={`admin-reports-alert ${
            error ? "error" : "success"
          }`}
        >
          {error ? (
            <AlertTriangle size={18} />
          ) : (
            <CheckCircle size={18} />
          )}

          <span>{error || success}</span>

          <button
            type="button"
            onClick={clearMessages}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="admin-reports-stats">
        <div className="admin-report-stat-card">
          <div className="admin-report-stat-icon total">
            <FileWarning size={21} />
          </div>

          <div>
            <span>Total reports</span>
            <strong>{statistics.total}</strong>
          </div>
        </div>

        <div className="admin-report-stat-card">
          <div className="admin-report-stat-icon pending">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{statistics.pending}</strong>
          </div>
        </div>

        <div className="admin-report-stat-card">
          <div className="admin-report-stat-icon reviewing">
            <Eye size={21} />
          </div>

          <div>
            <span>Under review</span>
            <strong>{statistics.underReview}</strong>
          </div>
        </div>

        <div className="admin-report-stat-card">
          <div className="admin-report-stat-icon resolved">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Resolved</span>
            <strong>{statistics.resolved}</strong>
          </div>
        </div>

        <div className="admin-report-stat-card">
          <div className="admin-report-stat-icon dismissed">
            <XCircle size={21} />
          </div>

          <div>
            <span>Dismissed</span>
            <strong>{statistics.dismissed}</strong>
          </div>
        </div>
      </div>

      <div className="admin-reports-content">
        <div className="admin-reports-toolbar">
          <div className="admin-reports-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search reports, reasons or reporters..."
              value={search}
              onChange={(event) =>
                handleFilterChange(setSearch, event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                onClick={() => handleFilterChange(setSearch, "")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="admin-reports-filters">
            <div className="admin-report-filter">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={(event) =>
                  handleFilterChange(
                    setStatusFilter,
                    event.target.value
                  )
                }
              >
                {statusOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-report-filter">
              <select
                value={targetFilter}
                onChange={(event) =>
                  handleFilterChange(
                    setTargetFilter,
                    event.target.value
                  )
                }
              >
                {targetOptions.map((option) => (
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
        </div>

        <div className="admin-reports-table-heading">
          <div>
            <h2>Submitted reports</h2>
            <p>
              {pagination.total} report
              {pagination.total === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="admin-reports-loading">
            <LoaderCircle size={30} />
            <span>Loading reports...</span>
          </div>
        ) : reports.length === 0 ? (
          <div className="admin-reports-empty">
            <div>
              <FileWarning size={30} />
            </div>

            <h3>No reports found</h3>

            <p>
              There are no reports matching your current search
              or filter settings.
            </p>
          </div>
        ) : (
          <>
            <div className="admin-reports-table-wrapper">
              <table className="admin-reports-table">
                <thead>
                  <tr>
                    <th>REPORT</th>
                    <th>REPORTED ITEM</th>
                    <th>REPORTER</th>
                    <th>DATE SUBMITTED</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => {
                    const TargetIcon = getTargetIcon(
                      report.targetType
                    );

                    return (
                      <tr key={report._id}>
                        <td>
                          <div className="admin-report-main-cell">
                            <strong>
                              {report.reason || "Untitled report"}
                            </strong>

                            <span>
                              {report.description?.length > 65
                                ? `${report.description.slice(0, 65)}...`
                                : report.description}
                            </span>
                          </div>
                        </td>

                        <td>
                          <div className="admin-report-target-cell">
                            <div className="admin-report-target-icon">
                              <TargetIcon size={17} />
                            </div>

                            <div>
                              <strong>
                                {getTargetName(report)}
                              </strong>

                              <span>
                                {report.targetType || "Unknown"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-report-reporter">
                            <div className="admin-report-avatar">
                              {getInitials(report.reporter?.name)}
                            </div>

                            <div>
                              <strong>
                                {report.reporter?.name || "Unknown"}
                              </strong>

                              <span>
                                {report.reporter?.email || "No email"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-report-date">
                            <CalendarDays size={15} />
                            {formatDate(report.createdAt)}
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-report-status ${report.status}`}
                          >
                            <span />
                            {statusLabels[report.status] ||
                              report.status}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="admin-report-view-button"
                            onClick={() =>
                              openReportDetails(report._id)
                            }
                          >
                            <Eye size={16} />
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="admin-reports-mobile-list">
              {reports.map((report) => {
                const TargetIcon = getTargetIcon(
                  report.targetType
                );

                return (
                  <article
                    className="admin-report-mobile-card"
                    key={report._id}
                  >
                    <div className="admin-report-mobile-top">
                      <div className="admin-report-mobile-icon">
                        <TargetIcon size={18} />
                      </div>

                      <span
                        className={`admin-report-status ${report.status}`}
                      >
                        <span />
                        {statusLabels[report.status] ||
                          report.status}
                      </span>
                    </div>

                    <h3>{report.reason}</h3>

                    <p>
                      {report.description?.length > 120
                        ? `${report.description.slice(0, 120)}...`
                        : report.description}
                    </p>

                    <div className="admin-report-mobile-meta">
                      <span>
                        <strong>Reported:</strong>{" "}
                        {getTargetName(report)}
                      </span>

                      <span>
                        <strong>By:</strong>{" "}
                        {report.reporter?.name || "Unknown"}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(report.createdAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="admin-report-mobile-review"
                      onClick={() =>
                        openReportDetails(report._id)
                      }
                    >
                      <Eye size={16} />
                      Review report
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="admin-reports-pagination">
              <span>
                Page {pagination.page || currentPage} of{" "}
                {pagination.totalPages || 1}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                {pageNumbers.map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={
                      currentPage === page ? "active" : ""
                    }
                    onClick={() => goToPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={
                    currentPage >= pagination.totalPages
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

      {detailsLoading && (
        <div className="admin-report-modal-overlay">
          <div className="admin-report-modal-loading">
            <LoaderCircle size={32} />
            <p>Loading report details...</p>
          </div>
        </div>
      )}

      {selectedReport && (
        <div
          className="admin-report-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeReportDetails();
            }
          }}
        >
          <div
            className="admin-report-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-report-modal-title"
          >
            <div className="admin-report-modal-header">
              <div>
                <span>REPORT REVIEW</span>
                <h2 id="admin-report-modal-title">
                  Report details
                </h2>
              </div>

              <button
                type="button"
                onClick={closeReportDetails}
                disabled={updating}
                aria-label="Close report details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-report-modal-body">
              <div className="admin-report-detail-section">
                <div className="admin-report-detail-heading">
                  <FileWarning size={18} />
                  Report information
                </div>

                <div className="admin-report-detail-card">
                  <span>Reason</span>
                  <strong>{selectedReport.reason}</strong>

                  <span>Description</span>
                  <p>{selectedReport.description}</p>

                  <span>Submitted</span>
                  <strong>
                    {formatDateTime(selectedReport.createdAt)}
                  </strong>
                </div>
              </div>

              <div className="admin-report-detail-section">
                <div className="admin-report-detail-heading">
                  <UserRound size={18} />
                  Reporter information
                </div>

                <div className="admin-report-person-card">
                  <div className="admin-report-person-avatar">
                    {getInitials(selectedReport.reporter?.name)}
                  </div>

                  <div>
                    <strong>
                      {selectedReport.reporter?.name || "Unknown"}
                    </strong>

                    <span>
                      {selectedReport.reporter?.email || "No email"}
                    </span>

                    <span>
                      {selectedReport.reporter?.role || "Unknown role"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="admin-report-detail-section">
                <div className="admin-report-detail-heading">
                  {(() => {
                    const TargetIcon = getTargetIcon(
                      selectedReport.targetType
                    );

                    return <TargetIcon size={18} />;
                  })()}

                  Reported item
                </div>

                <div className="admin-report-detail-card">
                  <span>Type</span>
                  <strong>
                    {selectedReport.targetType?.toUpperCase()}
                  </strong>

                  <span>Name</span>
                  <strong>
                    {getTargetName(selectedReport)}
                  </strong>

                  <span>Additional information</span>
                  <p>
                    {getTargetSubtitle(selectedReport) ||
                      "No additional information available."}
                  </p>

                  <span>Item ID</span>
                  <div className="admin-report-target-id">
                    <code>
                      {selectedReport.targetId}
                    </code>
                  </div>

                  {selectedReport.targetDetails?.isActive === false && (
                    <span className="admin-report-target-warning">
                      <AlertTriangle size={15} />
                      This reported account or company is inactive.
                    </span>
                  )}
                </div>
              </div>

              {selectedReport.reviewedBy && (
                <div className="admin-report-detail-section">
                  <div className="admin-report-detail-heading">
                    <CheckCircle size={18} />
                    Previous review
                  </div>

                  <div className="admin-report-detail-card">
                    <span>Reviewed by</span>
                    <strong>
                      {selectedReport.reviewedBy.name}
                    </strong>

                    <span>Review date</span>
                    <strong>
                      {formatDateTime(selectedReport.reviewedAt)}
                    </strong>
                  </div>
                </div>
              )}

              <form
                className="admin-report-review-form"
                onSubmit={handleUpdateStatus}
              >
                <div className="admin-report-detail-heading">
                  <MessageSquare size={18} />
                  Administrative review
                </div>

                <label htmlFor="admin-report-status">
                  Report status
                </label>

                <select
                  id="admin-report-status"
                  value={newStatus}
                  onChange={(event) =>
                    setNewStatus(event.target.value)
                  }
                  disabled={updating}
                >
                  {statusOptions
                    .filter((option) => option.value !== "all")
                    .map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                </select>

                <label htmlFor="admin-report-notes">
                  Administrative notes
                </label>

                <textarea
                  id="admin-report-notes"
                  value={adminNotes}
                  onChange={(event) =>
                    setAdminNotes(event.target.value)
                  }
                  placeholder="Add notes about your investigation or decision..."
                  rows={4}
                  maxLength={3000}
                  disabled={updating}
                />

                <div className="admin-report-notes-count">
                  {adminNotes.length}/3000 characters
                </div>

                <button
                  type="submit"
                  className="admin-report-save-button"
                  disabled={updating || !newStatus}
                >
                  {updating ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="admin-reports-spinning"
                      />
                      Saving changes...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={17} />
                      Save review
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminReports;