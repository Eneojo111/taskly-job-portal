import { useCallback, useEffect, useState } from "react";
import {
  UserPlus,
  Users,
  Mail,
  Trash2,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  getCompanyRecruiters,
  addCompanyRecruiter,
  removeCompanyRecruiter,
} from "../services/recruiterService";

import "./RecruiterManagement.css";

const getInitials = (name = "") => {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "R"
  );
};

const RecruiterManagement = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRecruiters = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCompanyRecruiters();

      setRecruiters(response.employees || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your company's recruiters."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecruiters();
  }, [loadRecruiters]);

  const handleAddRecruiter = async (event) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter the recruiter's email address.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      setAdding(true);

      const response = await addCompanyRecruiter(normalizedEmail);

      const newRecruiter = response.recruiter;

      if (newRecruiter) {
        setRecruiters((previous) => {
          const alreadyExists = previous.some(
            (recruiter) =>
              recruiter._id === newRecruiter.id ||
              recruiter.email === newRecruiter.email
          );

          if (alreadyExists) return previous;

          return [
            {
              ...newRecruiter,
              _id: newRecruiter.id,
            },
            ...previous,
          ];
        });
      } else {
        await loadRecruiters();
      }

      setEmail("");
      setSuccess(
        response.message || "Recruiter assigned successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to assign this recruiter. Please check the email address."
      );
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveRecruiter = async (recruiter) => {
    const recruiterId = recruiter._id || recruiter.id;

    if (!recruiterId) {
      setError("Unable to identify this recruiter.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${
        recruiter.name || recruiter.email
      } from your company?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setRemovingId(recruiterId);

      const response = await removeCompanyRecruiter(recruiterId);

      setRecruiters((previous) =>
        previous.filter(
          (item) =>
            (item._id || item.id) !== recruiterId
        )
      );

      setSuccess(
        response.message || "Recruiter removed successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove this recruiter."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const filteredRecruiters = recruiters.filter((recruiter) => {
    const searchValue = search.toLowerCase();

    return (
      recruiter.name?.toLowerCase().includes(searchValue) ||
      recruiter.email?.toLowerCase().includes(searchValue)
    );
  });

  return (
    <div className="recruiter-management-page">
      <div className="recruiter-management-header">
        <div>
          <span className="recruiter-management-eyebrow">
            EMPLOYER WORKSPACE
          </span>

          <h1>Recruiter Management</h1>

          <p>
            Add and manage the recruiters responsible for helping
            your company find great candidates.
          </p>
        </div>

        <div className="recruiter-management-header-icon">
          <Users size={30} />
        </div>
      </div>

      {error && (
        <div className="recruiter-management-alert error">
          <AlertCircle size={19} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="recruiter-management-alert success">
          <CheckCircle size={19} />
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            ×
          </button>
        </div>
      )}

      <div className="recruiter-management-summary">
        <div className="recruiter-summary-icon">
          <Users size={22} />
        </div>

        <div>
          <span>Total recruiters</span>
          <strong>{loading ? "…" : recruiters.length}</strong>
          <small>Recruiters assigned to your company</small>
        </div>
      </div>

      <section className="recruiter-add-card">
        <div className="recruiter-card-heading">
          <div className="recruiter-add-icon">
            <UserPlus size={21} />
          </div>

          <div>
            <h2>Add a recruiter</h2>
            <p>
              Enter the email address of an existing Taskly user
              to assign them to your company.
            </p>
          </div>
        </div>

        <form
          className="recruiter-add-form"
          onSubmit={handleAddRecruiter}
        >
          <div className="recruiter-email-input">
            <Mail size={18} />

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter recruiter's email address"
              required
            />
          </div>

          <button type="submit" disabled={adding}>
            {adding ? (
              <>
                <RefreshCw
                  size={17}
                  className="recruiter-spinner"
                />
                Assigning...
              </>
            ) : (
              <>
                <UserPlus size={17} />
                Add recruiter
              </>
            )}
          </button>
        </form>

        <div className="recruiter-add-note">
          <ShieldCheck size={16} />
          <span>
            Only eligible existing Taskly job seeker accounts can
            be assigned as recruiters.
          </span>
        </div>
      </section>

      <section className="recruiter-list-card">
        <div className="recruiter-list-heading">
          <div>
            <h2>Your recruiters</h2>
            <p>
              View and manage the recruiters assigned to your company.
            </p>
          </div>

          <button
            type="button"
            className="recruiter-refresh-button"
            onClick={loadRecruiters}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "recruiter-spinner" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="recruiter-search">
          <Search size={18} />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search recruiters by name or email..."
          />
        </div>

        {loading ? (
          <div className="recruiter-loading">
            <RefreshCw
              size={25}
              className="recruiter-spinner"
            />
            <p>Loading recruiters...</p>
          </div>
        ) : filteredRecruiters.length > 0 ? (
          <div className="recruiter-list">
            {filteredRecruiters.map((recruiter) => {
              const recruiterId =
                recruiter._id || recruiter.id;

              return (
                <article
                  className="recruiter-item"
                  key={recruiterId || recruiter.email}
                >
                  <div className="recruiter-avatar">
                    {getInitials(recruiter.name)}
                  </div>

                  <div className="recruiter-item-info">
                    <strong>
                      {recruiter.name || "Taskly Recruiter"}
                    </strong>

                    <span>
                      <Mail size={14} />
                      {recruiter.email}
                    </span>

                    <small>
                      <span className="recruiter-status-dot" />
                      Active recruiter
                    </small>
                  </div>

                  <div className="recruiter-item-actions">
                    <span className="recruiter-role-label">
                      Recruiter
                    </span>

                    <button
                      type="button"
                      className="recruiter-remove-button"
                      onClick={() =>
                        handleRemoveRecruiter(recruiter)
                      }
                      disabled={
                        !recruiterId ||
                        removingId === recruiterId
                      }
                      title="Remove recruiter"
                      aria-label={`Remove ${
                        recruiter.name || "recruiter"
                      }`}
                    >
                      {removingId === recruiterId ? (
                        <RefreshCw
                          size={17}
                          className="recruiter-spinner"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="recruiter-empty-state">
            <div className="recruiter-empty-icon">
              <UserRound size={30} />
            </div>

            <h3>
              {search
                ? "No matching recruiters"
                : "No recruiters assigned yet"}
            </h3>

            <p>
              {search
                ? "Try searching with another name or email address."
                : "When you assign a recruiter to your company, their details will appear here."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default RecruiterManagement;