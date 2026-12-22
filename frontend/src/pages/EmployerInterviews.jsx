
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Video,
  Phone,
  Plus,
  Search,
  RefreshCw,
  X,
  CheckCircle,
  XCircle,
  Edit,
  ExternalLink,
  User,
  LoaderCircle,
  MessageSquare,
} from "lucide-react";

import {
  getCompanyInterviews,
  createCompanyInterview,
  updateCompanyInterview,
  completeCompanyInterview,
  cancelCompanyInterview,
} from "../services/employerInterviewService";

import { getCompanyApplications } from "../services/employerDashboardService";

import "./EmployerInterviews.css";

const initialForm = {
  applicationId: "",
  title: "",
  description: "",
  scheduledAt: "",
  duration: 30,
  interviewType: "online",
  meetingLink: "",
  location: "",
};

const statusOptions = [
  "all",
  "scheduled",
  "rescheduled",
  "completed",
  "cancelled",
];

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const toLocalDateTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);
  const offset = parsedDate.getTimezoneOffset() * 60000;

  return new Date(parsedDate.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const getApplicantName = (interview) => {
  return (
    interview.applicant?.name ||
    interview.application?.applicant?.name ||
    "Applicant"
  );
};

const getJobTitle = (interview) => {
  return (
    interview.job?.title ||
    interview.application?.job?.title ||
    "Job position"
  );
};

const getCompanyName = (interview) => {
  return interview.company?.name || "Your company";
};

const getStatusClass = (status) => {
  return `interview-status interview-status-${status || "scheduled"}`;
};

function EmployerInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);

  const [selectedInterview, setSelectedInterview] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [form, setForm] = useState(initialForm);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [interviewResponse, applicationResponse] =
        await Promise.all([
          getCompanyInterviews({
            page: pagination.page,
            limit: pagination.limit,
            ...(statusFilter !== "all"
              ? { status: statusFilter }
              : {}),
          }),
          getCompanyApplications({
            page: 1,
            limit: 50,
          }),
        ]);

      setInterviews(interviewResponse.interviews || []);

      setPagination((previous) => ({
        ...previous,
        ...(interviewResponse.pagination || {}),
      }));

      setApplications(applicationResponse.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load interview information."
      );
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableApplications = useMemo(() => {
    return applications.filter((application) => {
      return !["rejected", "withdrawn"].includes(application.status);
    });
  }, [applications]);

  const filteredInterviews = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return interviews;

    return interviews.filter((interview) => {
      return [
        getApplicantName(interview),
        getJobTitle(interview),
        interview.title,
        getCompanyName(interview),
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword);
    });
  }, [interviews, search]);

  const statistics = useMemo(() => {
    return {
      total: pagination.total,
      scheduled: interviews.filter(
        (item) => item.status === "scheduled"
      ).length,
      completed: interviews.filter(
        (item) => item.status === "completed"
      ).length,
      cancelled: interviews.filter(
        (item) => item.status === "cancelled"
      ).length,
    };
  }, [interviews, pagination.total]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "duration" ? Number(value) : value,
    }));
  };

  const openCreateForm = () => {
    setEditingInterview(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (interview) => {
    setEditingInterview(interview);

    setForm({
      applicationId:
        interview.application?._id ||
        interview.application ||
        "",
      title: interview.title || "",
      description: interview.description || "",
      scheduledAt: toLocalDateTime(interview.scheduledAt),
      duration: interview.duration || 30,
      interviewType: interview.interviewType || "online",
      meetingLink: interview.meetingLink || "",
      location: interview.location || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingInterview(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Please enter an interview title.");
      return;
    }

    if (!form.scheduledAt) {
      setError("Please select an interview date and time.");
      return;
    }

    if (new Date(form.scheduledAt) <= new Date()) {
      setError("The interview must be scheduled for a future date.");
      return;
    }

    if (!form.duration || form.duration < 15 || form.duration > 240) {
      setError("Interview duration must be between 15 and 240 minutes.");
      return;
    }

    if (!editingInterview && !form.applicationId) {
      setError("Please select an applicant.");
      return;
    }

    if (
      form.interviewType === "online" &&
      !form.meetingLink.trim()
    ) {
      setError("Please provide the online meeting link.");
      return;
    }

    if (
      form.interviewType === "onsite" &&
      !form.location.trim()
    ) {
      setError("Please provide the interview location.");
      return;
    }

    const payload = {
      ...(editingInterview
        ? {}
        : { applicationId: form.applicationId }),
      title: form.title.trim(),
      description: form.description.trim(),
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      duration: Number(form.duration),
      interviewType: form.interviewType,
      ...(form.interviewType === "online"
        ? { meetingLink: form.meetingLink.trim() }
        : {}),
      ...(form.interviewType === "onsite"
        ? { location: form.location.trim() }
        : {}),
    };

    try {
      setSubmitting(true);

      if (editingInterview) {
        await updateCompanyInterview(editingInterview._id, payload);
        setSuccess("Interview updated successfully.");
      } else {
        await createCompanyInterview(payload);
        setSuccess("Interview scheduled successfully.");
      }

      closeForm();
      await loadData();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors?.map((item) => item.msg).join(" ") ||
          err.response?.data?.message ||
          "Unable to save the interview."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (interview) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel the interview with ${getApplicantName(
        interview
      )}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await cancelCompanyInterview(interview._id);

      setSuccess("Interview cancelled successfully.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to cancel the interview."
      );
    }
  };

  const openCompleteModal = (interview) => {
    setSelectedInterview(interview);
    setFeedback("");
    setShowCompleteModal(true);
  };

  const handleCompleteInterview = async (event) => {
    event.preventDefault();

    if (!selectedInterview || submitting) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await completeCompanyInterview(
        selectedInterview._id,
        feedback.trim()
      );

      setShowCompleteModal(false);
      setSelectedInterview(null);
      setFeedback("");

      setSuccess("Interview marked as completed.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete the interview."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const changePage = (nextPage) => {
    setPagination((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  if (loading && interviews.length === 0) {
    return (
      <div className="employer-interviews-loading">
        <LoaderCircle className="spin" size={32} />
        <p>Loading interviews...</p>
      </div>
    );
  }

  return (
    <section className="employer-interviews">
      <div className="employer-interviews-header">
        <div>
          <span className="dashboard-eyebrow">TALENT MANAGEMENT</span>
          <h1>Interview Management</h1>
          <p>
            Schedule interviews and manage your candidate conversations.
          </p>
        </div>

        <button
          type="button"
          className="interview-primary-button"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          Schedule Interview
        </button>
      </div>

      {error && (
        <div className="interview-alert interview-alert-error">
          <XCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="interview-alert interview-alert-success">
          <CheckCircle size={18} />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="interview-statistics">
        <div className="interview-stat-card">
          <span className="interview-stat-icon blue">
            <CalendarDays size={21} />
          </span>
          <div>
            <span>Total Interviews</span>
            <strong>{statistics.total}</strong>
          </div>
        </div>

        <div className="interview-stat-card">
          <span className="interview-stat-icon orange">
            <Clock size={21} />
          </span>
          <div>
            <span>Scheduled</span>
            <strong>{statistics.scheduled}</strong>
          </div>
        </div>

        <div className="interview-stat-card">
          <span className="interview-stat-icon green">
            <CheckCircle size={21} />
          </span>
          <div>
            <span>Completed</span>
            <strong>{statistics.completed}</strong>
          </div>
        </div>

        <div className="interview-stat-card">
          <span className="interview-stat-icon red">
            <XCircle size={21} />
          </span>
          <div>
            <span>Cancelled</span>
            <strong>{statistics.cancelled}</strong>
          </div>
        </div>
      </div>

      <div className="interview-toolbar">
        <div className="interview-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search applicants or positions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPagination((previous) => ({
              ...previous,
              page: 1,
            }));
          }}
          aria-label="Filter interviews by status"
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status === "all"
                ? "All Interviews"
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="interview-refresh-button"
          onClick={loadData}
          disabled={loading}
          aria-label="Refresh interviews"
        >
          <RefreshCw
            size={17}
            className={loading ? "spin" : ""}
          />
        </button>
      </div>

      <div className="interview-list">
        {filteredInterviews.length === 0 ? (
          <div className="interview-empty">
            <CalendarDays size={42} />
            <h3>No interviews found</h3>
            <p>
              Interviews scheduled for your company will appear here.
            </p>
            <button
              type="button"
              className="interview-primary-button"
              onClick={openCreateForm}
            >
              <Plus size={17} />
              Schedule Interview
            </button>
          </div>
        ) : (
          filteredInterviews.map((interview) => {
            const canManage = [
              "scheduled",
              "rescheduled",
            ].includes(interview.status);

            return (
              <article
                className="employer-interview-card"
                key={interview._id}
              >
                <div className="employer-interview-card-top">
                  <div className="interview-applicant">
                    <div className="interview-avatar">
                      <User size={22} />
                    </div>
                    <div>
                      <h3>{getApplicantName(interview)}</h3>
                      <p>{getJobTitle(interview)}</p>
                    </div>
                  </div>

                  <span className={getStatusClass(interview.status)}>
                    {interview.status || "scheduled"}
                  </span>
                </div>

                <div className="interview-card-title">
                  <h4>{interview.title}</h4>
                  {interview.description && (
                    <p>{interview.description}</p>
                  )}
                </div>

                <div className="interview-card-details">
                  <div>
                    <CalendarDays size={17} />
                    <span>{formatDate(interview.scheduledAt)}</span>
                  </div>

                  <div>
                    <Clock size={17} />
                    <span>
                      {formatTime(interview.scheduledAt)}
                      {" · "}
                      {interview.duration || 30} minutes
                    </span>
                  </div>

                  <div>
                    {interview.interviewType === "online" ? (
                      <Video size={17} />
                    ) : interview.interviewType === "phone" ? (
                      <Phone size={17} />
                    ) : (
                      <MapPin size={17} />
                    )}
                    <span>{interview.interviewType || "Not specified"}</span>
                  </div>

                  {interview.interviewType === "onsite" &&
                    interview.location && (
                      <div>
                        <MapPin size={17} />
                        <span>{interview.location}</span>
                      </div>
                    )}
                </div>

                {interview.interviewType === "online" &&
                  interview.meetingLink && (
                    <a
                      className="interview-meeting-link"
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Join meeting
                      <ExternalLink size={15} />
                    </a>
                  )}

                {interview.feedback && (
                  <div className="interview-feedback">
                    <MessageSquare size={16} />
                    <span>{interview.feedback}</span>
                  </div>
                )}

                <div className="interview-card-actions">
                  {canManage && (
                    <>
                      <button
                        type="button"
                        className="interview-action-button edit"
                        onClick={() => openEditForm(interview)}
                      >
                        <Edit size={15} />
                        Reschedule
                      </button>

                      <button
                        type="button"
                        className="interview-action-button complete"
                        onClick={() => openCompleteModal(interview)}
                      >
                        <CheckCircle size={15} />
                        Complete
                      </button>

                      <button
                        type="button"
                        className="interview-action-button cancel"
                        onClick={() => handleCancel(interview)}
                      >
                        <XCircle size={15} />
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="interview-pagination">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => changePage(pagination.page - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => changePage(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {showForm && (
        <div className="interview-modal-overlay">
          <div className="interview-modal">
            <div className="interview-modal-header">
              <div>
                <h2>
                  {editingInterview
                    ? "Reschedule Interview"
                    : "Schedule Interview"}
                </h2>
                <p>Enter the details for this interview.</p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="interview-form"
              onSubmit={handleSubmit}
            >
              {!editingInterview && (
                <div className="interview-form-group">
                  <label htmlFor="applicationId">Select Applicant</label>

                  <select
                    id="applicationId"
                    name="applicationId"
                    value={form.applicationId}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Choose an applicant</option>

                    {availableApplications.map((application) => (
                      <option
                        key={application._id}
                        value={application._id}
                      >
                        {application.applicant?.name || "Applicant"}
                        {" — "}
                        {application.job?.title || "Job position"}
                      </option>
                    ))}
                  </select>

                  {availableApplications.length === 0 && (
                    <small>No eligible applications are available.</small>
                  )}
                </div>
              )}

              <div className="interview-form-group">
                <label htmlFor="title">Interview Title</label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="e.g. Frontend Developer Interview"
                  required
                />
              </div>

              <div className="interview-form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Add interview instructions or details..."
                  rows="3"
                />
              </div>

              <div className="interview-form-grid">
                <div className="interview-form-group">
                  <label htmlFor="scheduledAt">Date and Time</label>
                  <input
                    id="scheduledAt"
                    type="datetime-local"
                    name="scheduledAt"
                    value={form.scheduledAt}
                    onChange={handleFormChange}
                    min={toLocalDateTime(new Date())}
                    required
                  />
                </div>

                <div className="interview-form-group">
                  <label htmlFor="duration">Duration (minutes)</label>
                  <input
                    id="duration"
                    type="number"
                    name="duration"
                    min="15"
                    max="240"
                    value={form.duration}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div className="interview-form-group">
                <label htmlFor="interviewType">Interview Type</label>
                <select
                  id="interviewType"
                  name="interviewType"
                  value={form.interviewType}
                  onChange={handleFormChange}
                  required
                >
                  <option value="online">Online</option>
                  <option value="onsite">Onsite</option>
                  <option value="phone">Phone</option>
                </select>
              </div>

              {form.interviewType === "online" && (
                <div className="interview-form-group">
                  <label htmlFor="meetingLink">Meeting Link</label>
                  <input
                    id="meetingLink"
                    type="url"
                    name="meetingLink"
                    value={form.meetingLink}
                    onChange={handleFormChange}
                    placeholder="https://..."
                    required
                  />
                </div>
              )}

              {form.interviewType === "onsite" && (
                <div className="interview-form-group">
                  <label htmlFor="location">Interview Location</label>
                  <input
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleFormChange}
                    placeholder="Enter interview address"
                    required
                  />
                </div>
              )}

              <div className="interview-form-actions">
                <button
                  type="button"
                  className="interview-secondary-button"
                  onClick={closeForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="interview-primary-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={17} className="spin" />
                      Saving...
                    </>
                  ) : editingInterview ? (
                    "Update Interview"
                  ) : (
                    "Schedule Interview"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCompleteModal && selectedInterview && (
        <div className="interview-modal-overlay">
          <div className="interview-modal interview-complete-modal">
            <div className="interview-modal-header">
              <div>
                <h2>Complete Interview</h2>
                <p>
                  Add feedback for {getApplicantName(selectedInterview)}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCompleteModal(false)}
                aria-label="Close feedback form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCompleteInterview}>
              <div className="interview-form-group">
                <label htmlFor="feedback">Interview Feedback</label>
                <textarea
                  id="feedback"
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  placeholder="Enter interview feedback..."
                  rows="5"
                />
              </div>

              <div className="interview-form-actions">
                <button
                  type="button"
                  className="interview-secondary-button"
                  onClick={() => setShowCompleteModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="interview-primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Complete Interview"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default EmployerInterviews;
