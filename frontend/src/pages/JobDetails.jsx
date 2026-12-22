import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getJobById } from "../services/jobService";
import {
  getMyResumes,
  uploadResume,
} from "../services/resumeService";
import { submitApplication } from "../services/applicationService";

import "./JobDetails.css";

const getJobPayload = (response) => {
  return response?.data ?? response;
};

const formatSalary = (salary) => {
  if (!salary) return "Salary not specified";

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

    return salary.isNegotiable ? "Negotiable" : "Salary not specified";
  } catch {
    return "Salary information available";
  }
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [job, setJob] = useState(null);
  const [jobLoading, setJobLoading] = useState(true);
  const [jobError, setJobError] = useState("");

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);

  const [coverLetter, setCoverLetter] = useState("");
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationSuccess, setApplicationSuccess] = useState(false);

  const [showApplicationForm, setShowApplicationForm] = useState(false);

  const fetchJob = useCallback(async () => {
    setJobLoading(true);
    setJobError("");

    try {
      const response = await getJobById(jobId);
      const receivedJob = getJobPayload(response);

      if (!receivedJob?._id && !receivedJob?.id) {
        throw new Error("The requested job could not be found.");
      }

      setJob(receivedJob);
    } catch (error) {
      setJob(null);
      setJobError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load this job. Please try again."
      );
    } finally {
      setJobLoading(false);
    }
  }, [jobId]);

  const fetchResumes = useCallback(async () => {
    setResumesLoading(true);
    setResumeError("");

    try {
      const response = await getMyResumes();
      const receivedResumes = response?.data || [];

      setResumes(receivedResumes);

      const defaultResume = receivedResumes.find(
        (resume) => resume.isDefault
      );

      if (defaultResume) {
        setSelectedResumeId(defaultResume._id);
      } else if (receivedResumes.length > 0) {
        setSelectedResumeId(receivedResumes[0]._id);
      }
    } catch (error) {
      setResumeError(
        error.response?.data?.message ||
          "Unable to load your uploaded resumes."
      );
    } finally {
      setResumesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  useEffect(() => {
    if (!authLoading && user?.role === "jobSeeker") {
      fetchResumes();
    }
  }, [user, authLoading, fetchResumes]);

  const selectedResume = useMemo(
    () => resumes.find((resume) => resume._id === selectedResumeId),
    [resumes, selectedResumeId]
  );

  const isExpired = useMemo(() => {
    if (!job?.applicationDeadline) return false;

    const deadline = new Date(job.applicationDeadline);
    deadline.setHours(23, 59, 59, 999);

    return deadline < new Date();
  }, [job]);

  const canApply = job?.status === "open" && !isExpired;

  const handleApplyClick = () => {
    if (!user) {
      navigate("/login", {
        state: { from: `/jobs/${jobId}` },
      });
      return;
    }

    if (user.role !== "jobSeeker") {
      setApplicationError(
        "Only job seekers can submit applications for vacancies."
      );
      return;
    }

    if (!canApply) {
      setApplicationError(
        "This vacancy is no longer accepting applications."
      );
      return;
    }

    setApplicationError("");
    setApplicationSuccess(false);
    setShowApplicationForm(true);

    document.getElementById("job-application-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const extension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    if (
      !allowedTypes.includes(file.type) &&
      !allowedExtensions.includes(extension)
    ) {
      setResumeError("Please upload a PDF, DOC, or DOCX file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeError("Your resume must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setUploadingResume(true);
    setResumeError("");

    try {
      const response = await uploadResume(file);
      const uploadedResume = response?.data;

      if (!uploadedResume?._id) {
        throw new Error(
          "The resume was uploaded, but its record could not be retrieved."
        );
      }

      setResumes((previous) => [uploadedResume, ...previous]);
      setSelectedResumeId(uploadedResume._id);
    } catch (error) {
      setResumeError(
        error.response?.data?.message ||
          error.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setUploadingResume(false);
      event.target.value = "";
    }
  };

  const handleApplicationSubmit = async (event) => {
    event.preventDefault();

    if (!user || user.role !== "jobSeeker") {
      setApplicationError(
        "Please sign in with a job seeker account to apply."
      );
      return;
    }

    if (!canApply) {
      setApplicationError(
        "This vacancy is no longer accepting applications."
      );
      return;
    }

    if (coverLetter.trim().length > 5000) {
      setApplicationError(
        "Your cover letter must not exceed 5,000 characters."
      );
      return;
    }

    setApplicationLoading(true);
    setApplicationError("");

    try {
      const applicationData = {
        jobId: job._id,
        coverLetter: coverLetter.trim(),
      };

      if (selectedResume?.fileUrl) {
        applicationData.resumeUrl = selectedResume.fileUrl;
      }

      await submitApplication(applicationData);

      setApplicationSuccess(true);
      setCoverLetter("");
      setShowApplicationForm(false);
    } catch (error) {
      setApplicationError(
        error.response?.data?.message ||
          "Your application could not be submitted. Please try again."
      );
    } finally {
      setApplicationLoading(false);
    }
  };

  if (jobLoading) {
    return (
      <div className="job-details-state-page">
        <div className="job-details-spinner"></div>
        <h2>Loading job details</h2>
        <p>Please wait while we retrieve this opportunity.</p>
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div className="job-details-state-page">
        <div className="job-details-state-icon">!</div>
        <h2>Job unavailable</h2>
        <p>{jobError || "This job could not be found."}</p>

        <Link to="/jobs" className="job-details-primary-button">
          Back to jobs
        </Link>
      </div>
    );
  }

  const companyName =
    typeof job.company === "object"
      ? job.company?.name || "Company"
      : "Company";

  const companyLogo =
    typeof job.company === "object" ? job.company?.logo : "";

  const companyLocation =
    typeof job.company === "object"
      ? job.company?.location
      : "";

  const responsibilities = Array.isArray(job.responsibilities)
    ? job.responsibilities
    : [];

  const requirements = Array.isArray(job.requirements)
    ? job.requirements
    : [];

  const qualifications = Array.isArray(job.qualifications)
    ? job.qualifications
    : [];

  const skills = Array.isArray(job.skills) ? job.skills : [];

  return (
    <div className="job-details-page">
      {/* Header */}
      <header className="job-details-header">
        <div className="job-details-header-inner">
          <Link to="/" className="job-details-logo">
            taskly<span>.</span>
          </Link>

          <nav className="job-details-nav">
            <Link to="/">Home</Link>
            <Link to="/jobs" className="active">
              Find Jobs
            </Link>
            {user && <Link to="/dashboard">Dashboard</Link>}
          </nav>

          <div className="job-details-header-actions">
            {user ? (
              <Link to="/dashboard" className="job-details-dashboard-link">
                My Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/register" className="job-details-register">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="job-details-main">
        <div className="job-details-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/jobs">Find Jobs</Link>
          <span>/</span>
          <span>Job Details</span>
        </div>

        {/* Job overview */}
        <section className="job-details-overview">
          <div className="job-details-company-logo">
            {companyLogo ? (
              <img src={companyLogo} alt={`${companyName} logo`} />
            ) : (
              <span>{companyName.charAt(0).toUpperCase()}</span>
            )}
          </div>

          <div className="job-details-overview-info">
            <div className="job-details-badges">
              {job.isFeatured && (
                <span className="job-details-featured">Featured</span>
              )}

              <span
                className={
                  canApply
                    ? "job-details-status open"
                    : "job-details-status closed"
                }
              >
                {isExpired
                  ? "Deadline passed"
                  : formatLabel(job.status)}
              </span>
            </div>

            <h1>{job.title}</h1>

            <p className="job-details-company-name">
              {companyName}
              {companyLocation ? ` · ${companyLocation}` : ""}
            </p>

            <div className="job-details-meta">
              <span>⌖ {job.location}</span>
              <span>◷ {formatLabel(job.employmentType)}</span>
              <span>◎ {formatLabel(job.workplaceType)}</span>
              <span>◇ {formatLabel(job.experienceLevel)}</span>
            </div>
          </div>

          <div className="job-details-overview-action">
            <strong>{formatSalary(job.salary)}</strong>
            <span>Salary range</span>

            <button
              type="button"
              onClick={handleApplyClick}
              disabled={!canApply}
            >
              {canApply ? "Apply for this job" : "Applications closed"}
            </button>
          </div>
        </section>

        {applicationSuccess && (
          <div className="job-application-success">
            <strong>Application submitted successfully!</strong>
            <p>
              Your application has been received. You can track its
              progress from your Taskly dashboard.
            </p>
            <Link to="/dashboard">Go to my dashboard</Link>
          </div>
        )}

        {applicationError && (
          <div className="job-application-alert">
            {applicationError}
          </div>
        )}

        <div className="job-details-content">
          {/* Main job information */}
          <div className="job-details-primary">
            <section className="job-details-section">
              <h2>Job Description</h2>
              <p className="job-details-description">
                {job.description || "No job description provided."}
              </p>
            </section>

            {responsibilities.length > 0 && (
              <section className="job-details-section">
                <h2>Key Responsibilities</h2>

                <ul>
                  {responsibilities.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {requirements.length > 0 && (
              <section className="job-details-section">
                <h2>Requirements</h2>

                <ul>
                  {requirements.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {qualifications.length > 0 && (
              <section className="job-details-section">
                <h2>Qualifications</h2>

                <ul>
                  {qualifications.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {skills.length > 0 && (
              <section className="job-details-section">
                <h2>Required Skills</h2>

                <div className="job-details-skills">
                  {skills.map((skill, index) => (
                    <span key={`${skill}-${index}`}>{skill}</span>
                  ))}
                </div>
              </section>
            )}

            {/* Application form */}
            {showApplicationForm && user?.role === "jobSeeker" && (
              <section
                className="job-application-form-section"
                id="job-application-form"
              >
                <div className="job-application-form-heading">
                  <span>YOUR NEXT CAREER MOVE</span>
                  <h2>Apply for this position</h2>
                  <p>
                    Complete the information below to submit your
                    application.
                  </p>
                </div>

                <form onSubmit={handleApplicationSubmit}>
                  <div className="application-form-group">
                    <label htmlFor="coverLetter">
                      Cover letter
                    </label>

                    <textarea
                      id="coverLetter"
                      rows="7"
                      maxLength={5000}
                      placeholder="Introduce yourself and explain why you're a good fit for this role..."
                      value={coverLetter}
                      onChange={(event) =>
                        setCoverLetter(event.target.value)
                      }
                    />

                    <small>
                      {coverLetter.length}/5000 characters
                    </small>
                  </div>

                  <div className="application-form-group">
                    <label>Select a resume</label>

                    {resumesLoading ? (
                      <p className="resume-loading-message">
                        Loading your resumes...
                      </p>
                    ) : resumes.length > 0 ? (
                      <div className="application-resume-list">
                        <label className="application-resume-option">
                          <input
                            type="radio"
                            name="selectedResume"
                            checked={selectedResumeId === ""}
                            onChange={() => setSelectedResumeId("")}
                          />

                          <span>
                            Apply without attaching a resume
                          </span>
                        </label>

                        {resumes.map((resume) => (
                          <label
                            className="application-resume-option"
                            key={resume._id}
                          >
                            <input
                              type="radio"
                              name="selectedResume"
                              checked={selectedResumeId === resume._id}
                              onChange={() =>
                                setSelectedResumeId(resume._id)
                              }
                            />

                            <span className="application-resume-name">
                              {resume.originalName || "Uploaded resume"}
                              {resume.isDefault && (
                                <small>Default resume</small>
                              )}
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="resume-empty-message">
                        You haven't uploaded a resume yet. You can
                        upload one below or continue without attaching
                        a resume.
                      </p>
                    )}

                    {resumeError && (
                      <p className="resume-error-message">
                        {resumeError}
                      </p>
                    )}

                    <div className="resume-upload-area">
                      <label htmlFor="resumeUpload">
                        {uploadingResume
                          ? "Uploading resume..."
                          : "Upload a new resume"}
                      </label>

                      <input
                        id="resumeUpload"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        disabled={uploadingResume}
                        onChange={handleResumeUpload}
                      />

                      <small>
                        PDF, DOC or DOCX. Maximum file size: 5 MB.
                      </small>
                    </div>
                  </div>

                  {applicationError && (
                    <div className="job-application-alert form-alert">
                      {applicationError}
                    </div>
                  )}

                  <div className="application-form-actions">
                    <button
                      type="button"
                      className="application-cancel-button"
                      onClick={() => {
                        setShowApplicationForm(false);
                        setApplicationError("");
                      }}
                      disabled={applicationLoading}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="application-submit-button"
                      disabled={applicationLoading || uploadingResume}
                    >
                      {applicationLoading
                        ? "Submitting..."
                        : "Submit application"}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="job-details-sidebar">
            <section className="job-details-sidebar-card">
              <h3>Job Overview</h3>

              <div className="job-overview-item">
                <span>Job category</span>
                <strong>{job.category || "Not specified"}</strong>
              </div>

              <div className="job-overview-item">
                <span>Industry</span>
                <strong>{job.industry || "Not specified"}</strong>
              </div>

              <div className="job-overview-item">
                <span>Experience level</span>
                <strong>{formatLabel(job.experienceLevel)}</strong>
              </div>

              <div className="job-overview-item">
                <span>Employment type</span>
                <strong>{formatLabel(job.employmentType)}</strong>
              </div>

              <div className="job-overview-item">
                <span>Workplace</span>
                <strong>{formatLabel(job.workplaceType)}</strong>
              </div>

              <div className="job-overview-item">
                <span>Vacancies</span>
                <strong>{job.vacancies ?? "Not specified"}</strong>
              </div>

              <div className="job-overview-item">
                <span>Posted on</span>
                <strong>{formatDate(job.createdAt)}</strong>
              </div>

              <div className="job-overview-item">
                <span>Application deadline</span>
                <strong>
                  {formatDate(job.applicationDeadline)}
                </strong>
              </div>
            </section>

            <section className="job-details-sidebar-card company-card">
              <h3>About the company</h3>

              <div className="company-card-heading">
                <div className="company-card-logo">
                  {companyLogo ? (
                    <img src={companyLogo} alt={`${companyName} logo`} />
                  ) : (
                    <span>{companyName.charAt(0).toUpperCase()}</span>
                  )}
                </div>

                <strong>{companyName}</strong>
              </div>

              <p>
                {typeof job.company === "object"
                  ? job.company?.industry ||
                    "Explore this opportunity and learn more about the company."
                  : "Explore this opportunity and learn more about the company."}
              </p>
            </section>
          </aside>
        </div>

        <div className="job-details-back-link">
          <Link to="/jobs">← Back to all jobs</Link>
        </div>
      </main>

      <footer className="job-details-footer">
        <div className="job-details-footer-inner">
          <Link to="/" className="job-details-logo">
            taskly<span>.</span>
          </Link>

          <p>Your next opportunity starts here.</p>

          <span>
            © {new Date().getFullYear()} Taskly. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default JobDetails;