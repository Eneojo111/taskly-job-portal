import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  Phone,
  BriefcaseBusiness,
  Building2,
  RefreshCw,
  Search,
  X,
  ExternalLink,
  CalendarCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  UserRound,
} from "lucide-react";

import {
  getMyInterviews,
  getInterviewById,
  cancelInterview,
} from "../services/interviewService";

import "./MyInterviews.css";

const statusOptions = [
  "all",
  "scheduled",
  "rescheduled",
  "completed",
  "cancelled",
];

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "Time unavailable";

  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not available";

  return `${formatDate(date)} at ${formatTime(date)}`;
};

const getStatusClass = (status) => {
  switch (status) {
    case "scheduled":
      return "scheduled";
    case "rescheduled":
      return "rescheduled";
    case "completed":
      return "completed";
    case "cancelled":
      return "cancelled";
    default:
      return "default";
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case "scheduled":
      return <CalendarCheck size={15} />;
    case "rescheduled":
      return <RefreshCw size={15} />;
    case "completed":
      return <CheckCircle2 size={15} />;
    case "cancelled":
      return <XCircle size={15} />;
    default:
      return <AlertCircle size={15} />;
  }
};

const getInterviewTypeIcon = (type) => {
  switch (type) {
    case "online":
      return <Video size={17} />;
    case "onsite":
      return <MapPin size={17} />;
    case "phone":
      return <Phone size={17} />;
    default:
      return <CalendarDays size={17} />;
  }
};

const MyInterviews = ({ onInterviewsChange }) => {
  const [interviews, setInterviews] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedInterview, setSelectedInterview] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const fetchInterviews = useCallback(
    async (page = 1, showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");
        setActionMessage("");

        const params = {
          page,
          limit: 10,
        };

        if (statusFilter !== "all") {
          params.status = statusFilter;
        }

        const response = await getMyInterviews(params);

        setInterviews(response.interviews || []);
        setPagination(
          response.pagination || {
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 1,
          }
        );
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    fetchInterviews(1);
  }, [fetchInterviews]);

  const handleRefresh = () => {
    fetchInterviews(pagination.page, true);
  };

  const handleStatusChange = (status) => {
    setStatusFilter(status);
  };

  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.page
    ) {
      return;
    }

    fetchInterviews(page);
  };

  const handleViewDetails = async (interviewId) => {
    try {
      setLoadingDetails(true);
      setSelectedInterview(null);

      const response = await getInterviewById(interviewId);

      setSelectedInterview(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCancelInterview = async (interview) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${interview.title}"?`
    );

    if (!confirmed) return;

    try {
      setCancellingId(interview._id);
      setError("");
      setActionMessage("");

      const response = await cancelInterview(interview._id);

      setActionMessage(
        response.message || "Interview cancelled successfully."
      );

      setSelectedInterview((current) => {
        if (!current || current._id !== interview._id) {
          return current;
        }

        return response.data || {
          ...current,
          status: "cancelled",
        };
      });

      await fetchInterviews(pagination.page, true);

      if (onInterviewsChange) {
        onInterviewsChange();
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setCancellingId(null);
    }
  };

  const filteredInterviews = interviews.filter((interview) => {
    const searchValue = searchTerm.toLowerCase();

    const jobTitle = interview.job?.title || "";
    const companyName = interview.company?.name || "";
    const interviewTitle = interview.title || "";

    return (
      jobTitle.toLowerCase().includes(searchValue) ||
      companyName.toLowerCase().includes(searchValue) ||
      interviewTitle.toLowerCase().includes(searchValue)
    );
  });

  const canCancel = (interview) =>
    !["completed", "cancelled"].includes(interview.status);

  const closeDetails = () => {
    setSelectedInterview(null);
  };

  if (loading) {
    return (
      <section className="my-interviews-page">
        <div className="my-interviews-loading">
          <div className="my-interviews-spinner"></div>
          <p>Loading your interviews...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="my-interviews-page">
      <div className="my-interviews-header">
        <div>
          <span className="my-interviews-eyebrow">
            CAREER MANAGEMENT
          </span>

          <h2>My Interviews</h2>

          <p>
            Keep track of your upcoming interviews and interview
            schedules.
          </p>
        </div>

        <button
          type="button"
          className="my-interviews-refresh"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "my-interviews-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="my-interviews-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {actionMessage && (
        <div className="my-interviews-alert success">
          <CheckCircle2 size={18} />
          <span>{actionMessage}</span>
        </div>
      )}

      <div className="my-interviews-summary">
        <div className="my-interviews-summary-card">
          <div className="my-interviews-summary-icon blue">
            <CalendarDays size={20} />
          </div>

          <div>
            <span>Total Interviews</span>
            <strong>{pagination.total}</strong>
          </div>
        </div>

        <div className="my-interviews-summary-card">
          <div className="my-interviews-summary-icon green">
            <CalendarCheck size={20} />
          </div>

          <div>
            <span>Scheduled / Rescheduled</span>
            <strong>
              {interviews.filter((interview) =>
                ["scheduled", "rescheduled"].includes(interview.status)
              ).length}
            </strong>
          </div>
        </div>

        <div className="my-interviews-summary-card">
          <div className="my-interviews-summary-icon purple">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Completed</span>
            <strong>
              {
                interviews.filter(
                  (interview) => interview.status === "completed"
                ).length
              }
            </strong>
          </div>
        </div>
      </div>

      <div className="my-interviews-toolbar">
        <div className="my-interviews-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by interview, job or company..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="my-interviews-filters">
          <label htmlFor="interview-status-filter">
            Status:
          </label>

          <select
            id="interview-status-filter"
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "all"
                  ? "All Interviews"
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredInterviews.length === 0 ? (
        <div className="my-interviews-empty">
          <div className="my-interviews-empty-icon">
            <CalendarDays size={30} />
          </div>

          <h3>
            {searchTerm || statusFilter !== "all"
              ? "No matching interviews"
              : "No interviews scheduled yet"}
          </h3>

          <p>
            {searchTerm || statusFilter !== "all"
              ? "Try changing your search or status filter."
              : "When an employer schedules an interview for one of your applications, it will appear here."}
          </p>

          {(searchTerm || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="my-interviews-list">
          {filteredInterviews.map((interview) => (
            <article
              className="my-interview-card"
              key={interview._id}
            >
              <div className="my-interview-card-top">
                <div className="my-interview-heading">
                  <div className="my-interview-icon">
                    <CalendarDays size={21} />
                  </div>

                  <div>
                    <h3>{interview.title}</h3>

                    <p>
                      {interview.company?.name ||
                        "Company not available"}
                    </p>
                  </div>
                </div>

                <span
                  className={`my-interview-status ${getStatusClass(
                    interview.status
                  )}`}
                >
                  {getStatusIcon(interview.status)}
                  {interview.status}
                </span>
              </div>

              {interview.description && (
                <p className="my-interview-description">
                  {interview.description}
                </p>
              )}

              <div className="my-interview-information">
                <div>
                  <CalendarDays size={16} />
                  <span>{formatDate(interview.scheduledAt)}</span>
                </div>

                <div>
                  <Clock3 size={16} />
                  <span>
                    {formatTime(interview.scheduledAt)}
                    {" · "}
                    {interview.duration || 30} minutes
                  </span>
                </div>

                <div>
                  {getInterviewTypeIcon(interview.interviewType)}
                  <span>
                    {interview.interviewType
                      ? interview.interviewType.charAt(0).toUpperCase() +
                        interview.interviewType.slice(1)
                      : "Type unavailable"}
                  </span>
                </div>

                <div>
                  <BriefcaseBusiness size={16} />
                  <span>
                    {interview.job?.title || "Job not available"}
                  </span>
                </div>
              </div>

              <div className="my-interview-card-bottom">
                <button
                  type="button"
                  className="my-interview-details-button"
                  onClick={() => handleViewDetails(interview._id)}
                >
                  View Details
                </button>

                <div className="my-interview-actions">
                  {interview.interviewType === "online" &&
                    interview.meetingLink &&
                    interview.status !== "cancelled" && (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="my-interview-meeting-link"
                      >
                        <Video size={15} />
                        Meeting Link
                        <ExternalLink size={13} />
                      </a>
                    )}

                  {canCancel(interview) && (
                    <button
                      type="button"
                      className="my-interview-cancel-button"
                      onClick={() =>
                        handleCancelInterview(interview)
                      }
                      disabled={cancellingId === interview._id}
                    >
                      {cancellingId === interview._id
                        ? "Cancelling..."
                        : "Cancel Interview"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="my-interviews-pagination">
          <button
            type="button"
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page <= 1}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}

      {loadingDetails && (
        <div className="my-interviews-modal-overlay">
          <div className="my-interviews-modal-loading">
            <div className="my-interviews-spinner"></div>
            <p>Loading interview details...</p>
          </div>
        </div>
      )}

      {selectedInterview && (
        <div
          className="my-interviews-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="my-interviews-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="my-interviews-modal-header">
              <div>
                <span>INTERVIEW DETAILS</span>
                <h3>{selectedInterview.title}</h3>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close interview details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="my-interviews-modal-body">
              <div className="my-interviews-detail-status">
                <span
                  className={`my-interview-status ${getStatusClass(
                    selectedInterview.status
                  )}`}
                >
                  {getStatusIcon(selectedInterview.status)}
                  {selectedInterview.status}
                </span>
              </div>

              <div className="my-interviews-detail-item">
                <CalendarDays size={19} />
                <div>
                  <span>Date and time</span>
                  <strong>
                    {formatDateTime(selectedInterview.scheduledAt)}
                  </strong>
                </div>
              </div>

              <div className="my-interviews-detail-item">
                <Clock3 size={19} />
                <div>
                  <span>Duration</span>
                  <strong>
                    {selectedInterview.duration || 30} minutes
                  </strong>
                </div>
              </div>

              <div className="my-interviews-detail-item">
                {getInterviewTypeIcon(
                  selectedInterview.interviewType
                )}
                <div>
                  <span>Interview type</span>
                  <strong>
                    {selectedInterview.interviewType || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="my-interviews-detail-item">
                <BriefcaseBusiness size={19} />
                <div>
                  <span>Position</span>
                  <strong>
                    {selectedInterview.job?.title ||
                      "Job not available"}
                  </strong>
                </div>
              </div>

              <div className="my-interviews-detail-item">
                <Building2 size={19} />
                <div>
                  <span>Company</span>
                  <strong>
                    {selectedInterview.company?.name ||
                      "Company not available"}
                  </strong>
                </div>
              </div>

              {selectedInterview.scheduledBy?.name && (
                <div className="my-interviews-detail-item">
                  <UserRound size={19} />
                  <div>
                    <span>Scheduled by</span>
                    <strong>
                      {selectedInterview.scheduledBy.name}
                    </strong>
                  </div>
                </div>
              )}

              {selectedInterview.location && (
                <div className="my-interviews-detail-item">
                  <MapPin size={19} />
                  <div>
                    <span>Interview location</span>
                    <strong>{selectedInterview.location}</strong>
                  </div>
                </div>
              )}

              {selectedInterview.meetingLink &&
                selectedInterview.status !== "cancelled" && (
                  <div className="my-interviews-detail-item">
                    <Video size={19} />
                    <div>
                      <span>Online meeting</span>
                      <a
                        href={selectedInterview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open meeting link
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                )}

              {selectedInterview.description && (
                <div className="my-interviews-detail-description">
                  <h4>Interview Description</h4>
                  <p>{selectedInterview.description}</p>
                </div>
              )}

              {selectedInterview.interviewerNotes && (
                <div className="my-interviews-detail-description">
                  <h4>Interviewer Notes</h4>
                  <p>{selectedInterview.interviewerNotes}</p>
                </div>
              )}

              {selectedInterview.feedback && (
                <div className="my-interviews-detail-description">
                  <h4>Interview Feedback</h4>
                  <p>{selectedInterview.feedback}</p>
                </div>
              )}
            </div>

            <div className="my-interviews-modal-footer">
              {canCancel(selectedInterview) && (
                <button
                  type="button"
                  className="my-interview-cancel-button"
                  onClick={() =>
                    handleCancelInterview(selectedInterview)
                  }
                  disabled={
                    cancellingId === selectedInterview._id
                  }
                >
                  {cancellingId === selectedInterview._id
                    ? "Cancelling..."
                    : "Cancel Interview"}
                </button>
              )}

              <button
                type="button"
                className="my-interviews-close-button"
                onClick={closeDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MyInterviews;