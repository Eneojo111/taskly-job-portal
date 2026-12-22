import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  MapPin,
  Mail,
  Globe,
  CheckCircle,
  XCircle,
  ShieldCheck,
  ShieldX,
  ChevronLeft,
  ChevronRight,
  Users,
  BriefcaseBusiness,
  AlertCircle,
  LoaderCircle,
  Eye,
  X,
} from "lucide-react";

import {
  getAdminCompanies,
  updateAdminCompanyStatus,
  updateAdminCompanyVerification,
} from "../services/adminCompanyService";

import "./AdminCompanies.css";

const getErrorMessage = (error, fallback) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({
    totalCompanies: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);

  const fetchCompanies = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = {
          page,
          limit: 10,
          search: search.trim(),
          status: statusFilter,
          verification: verificationFilter,
          sort,
        };

        const response = await getAdminCompanies(params);

        setCompanies(response.companies || []);

        setPagination(
          response.pagination || {
            totalCompanies: 0,
            currentPage: 1,
            totalPages: 1,
            limit: 10,
          }
        );
      } catch (requestError) {
        setError(
          getErrorMessage(
            requestError,
            "Unable to retrieve companies."
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, statusFilter, verificationFilter, sort]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchCompanies();
    }, search ? 350 : 0);

    return () => clearTimeout(timeout);
  }, [fetchCompanies, search]);

  const showMessage = (type, message) => {
    if (type === "success") {
      setSuccess(message);
      setError("");
    } else {
      setError(message);
      setSuccess("");
    }

    window.setTimeout(() => {
      setSuccess("");
      setError("");
    }, 4000);
  };

  const handleStatusChange = async (company) => {
    const nextStatus = !company.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${company.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(`${company._id}-status`);

      const response = await updateAdminCompanyStatus(
        company._id,
        nextStatus
      );

      const updatedCompany = response.company;

      setCompanies((currentCompanies) =>
        currentCompanies.map((item) =>
          item._id === company._id
            ? updatedCompany
            : item
        )
      );

      if (selectedCompany?._id === company._id) {
        setSelectedCompany(updatedCompany);
      }

      showMessage(
        "success",
        response.message ||
          `Company ${nextStatus ? "activated" : "deactivated"} successfully.`
      );
    } catch (requestError) {
      showMessage(
        "error",
        getErrorMessage(
          requestError,
          "Unable to update company status."
        )
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleVerificationChange = async (company) => {
    const nextVerification = !company.isVerified;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextVerification ? "verify" : "remove verification from"
      } ${company.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(`${company._id}-verification`);

      const response = await updateAdminCompanyVerification(
        company._id,
        nextVerification
      );

      const updatedCompany = response.company;

      setCompanies((currentCompanies) =>
        currentCompanies.map((item) =>
          item._id === company._id
            ? updatedCompany
            : item
        )
      );

      if (selectedCompany?._id === company._id) {
        setSelectedCompany(updatedCompany);
      }

      showMessage(
        "success",
        response.message ||
          `Company verification ${
            nextVerification ? "completed" : "removed"
          } successfully.`
      );
    } catch (requestError) {
      showMessage(
        "error",
        getErrorMessage(
          requestError,
          "Unable to update company verification."
        )
      );
    } finally {
      setActionLoading("");
    }
  };

  const statistics = useMemo(() => {
    return {
      total: pagination.totalCompanies,
      active: companies.filter((company) => company.isActive).length,
      inactive: companies.filter((company) => !company.isActive).length,
      verified: companies.filter((company) => company.isVerified).length,
    };
  }, [companies, pagination.totalCompanies]);

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleRefresh = () => {
    fetchCompanies(true);
  };

  const totalPages = Math.max(pagination.totalPages || 1, 1);

  return (
    <div className="admin-companies-page">
      <div className="admin-companies-header">
        <div>
          <span className="admin-companies-eyebrow">
            TASKLY ADMINISTRATION
          </span>

          <h1>Company Management</h1>

          <p>
            Manage registered companies, review their information,
            and control verification and account status.
          </p>
        </div>

        <button
          type="button"
          className="admin-companies-refresh"
          onClick={handleRefresh}
          disabled={refreshing || loading}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "admin-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {success && (
        <div className="admin-companies-alert success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="admin-companies-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="admin-companies-stats">
        <div className="admin-company-stat-card">
          <div className="admin-company-stat-icon purple">
            <Building2 size={21} />
          </div>

          <div>
            <span>Total Companies</span>
            <strong>{statistics.total}</strong>
          </div>
        </div>

        <div className="admin-company-stat-card">
          <div className="admin-company-stat-icon green">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Active on Page</span>
            <strong>{statistics.active}</strong>
          </div>
        </div>

        <div className="admin-company-stat-card">
          <div className="admin-company-stat-icon red">
            <XCircle size={21} />
          </div>

          <div>
            <span>Inactive on Page</span>
            <strong>{statistics.inactive}</strong>
          </div>
        </div>

        <div className="admin-company-stat-card">
          <div className="admin-company-stat-icon blue">
            <ShieldCheck size={21} />
          </div>

          <div>
            <span>Verified on Page</span>
            <strong>{statistics.verified}</strong>
          </div>
        </div>
      </div>

      <div className="admin-companies-toolbar">
        <div className="admin-companies-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search companies, industries, locations..."
            value={search}
            onChange={(event) =>
              handleSearchChange(event.target.value)
            }
          />
        </div>

        <div className="admin-companies-filters">
          <select
            value={statusFilter}
            onChange={(event) =>
              handleFilterChange(setStatusFilter, event.target.value)
            }
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={verificationFilter}
            onChange={(event) =>
              handleFilterChange(
                setVerificationFilter,
                event.target.value
              )
            }
          >
            <option value="all">All verification</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>

          <select
            value={sort}
            onChange={(event) =>
              handleFilterChange(setSort, event.target.value)
            }
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <div className="admin-companies-content">
        <div className="admin-companies-table-heading">
          <div>
            <h2>Registered Companies</h2>
            <p>
              {pagination.totalCompanies}{" "}
              {pagination.totalCompanies === 1 ? "company" : "companies"}{" "}
              found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="admin-companies-loading">
            <LoaderCircle size={32} className="admin-spinning" />
            <span>Loading companies...</span>
          </div>
        ) : companies.length === 0 ? (
          <div className="admin-companies-empty">
            <Building2 size={42} />
            <h3>No companies found</h3>
            <p>
              There are no companies matching your current search
              or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="admin-companies-table-wrapper">
              <table className="admin-companies-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Industry</th>
                    <th>Employer</th>
                    <th>Status</th>
                    <th>Verification</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {companies.map((company) => {
                    const employer =
                      company.employer || {};

                    return (
                      <tr key={company._id}>
                        <td>
                          <div className="admin-company-identity">
                            <div className="admin-company-logo">
                              {company.logo ? (
                                <img
                                  src={company.logo}
                                  alt={`${company.name} logo`}
                                />
                              ) : (
                                <Building2 size={21} />
                              )}
                            </div>

                            <div>
                              <strong>{company.name}</strong>
                              <span>{company.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="admin-company-industry">
                            {company.industry || "Not specified"}
                          </span>
                        </td>

                        <td>
                          <div className="admin-company-employer">
                            <strong>
                              {employer.name || "Unknown employer"}
                            </strong>
                            <span>
                              {employer.email || "No email available"}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-company-status ${
                              company.isActive ? "active" : "inactive"
                            }`}
                          >
                            {company.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-company-verification ${
                              company.isVerified
                                ? "verified"
                                : "unverified"
                            }`}
                          >
                            {company.isVerified ? (
                              <ShieldCheck size={14} />
                            ) : (
                              <ShieldX size={14} />
                            )}

                            {company.isVerified
                              ? "Verified"
                              : "Unverified"}
                          </span>
                        </td>

                        <td>
                          <span className="admin-company-date">
                            {formatDate(company.createdAt)}
                          </span>
                        </td>

                        <td>
                          <div className="admin-company-actions">
                            <button
                              type="button"
                              className="admin-company-action view"
                              title="View company details"
                              onClick={() =>
                                setSelectedCompany(company)
                              }
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              className={`admin-company-action ${
                                company.isActive
                                  ? "deactivate"
                                  : "activate"
                              }`}
                              title={
                                company.isActive
                                  ? "Deactivate company"
                                  : "Activate company"
                              }
                              disabled={
                                actionLoading ===
                                `${company._id}-status`
                              }
                              onClick={() =>
                                handleStatusChange(company)
                              }
                            >
                              {actionLoading ===
                              `${company._id}-status` ? (
                                <LoaderCircle
                                  size={16}
                                  className="admin-spinning"
                                />
                              ) : company.isActive ? (
                                <XCircle size={16} />
                              ) : (
                                <CheckCircle size={16} />
                              )}
                            </button>

                            <button
                              type="button"
                              className={`admin-company-action ${
                                company.isVerified
                                  ? "unverify"
                                  : "verify"
                              }`}
                              title={
                                company.isVerified
                                  ? "Remove verification"
                                  : "Verify company"
                              }
                              disabled={
                                actionLoading ===
                                `${company._id}-verification`
                              }
                              onClick={() =>
                                handleVerificationChange(company)
                              }
                            >
                              {actionLoading ===
                              `${company._id}-verification` ? (
                                <LoaderCircle
                                  size={16}
                                  className="admin-spinning"
                                />
                              ) : (
                                <ShieldCheck size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="admin-companies-mobile-list">
              {companies.map((company) => {
                const employer = company.employer || {};

                return (
                  <article
                    className="admin-company-mobile-card"
                    key={company._id}
                  >
                    <div className="admin-company-mobile-top">
                      <div className="admin-company-identity">
                        <div className="admin-company-logo">
                          {company.logo ? (
                            <img
                              src={company.logo}
                              alt={`${company.name} logo`}
                            />
                          ) : (
                            <Building2 size={21} />
                          )}
                        </div>

                        <div>
                          <strong>{company.name}</strong>
                          <span>{company.industry}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="admin-company-action view"
                        onClick={() =>
                          setSelectedCompany(company)
                        }
                        title="View company details"
                      >
                        <Eye size={16} />
                      </button>
                    </div>

                    <div className="admin-company-mobile-info">
                      <span>
                        <Mail size={14} />
                        {company.email}
                      </span>

                      <span>
                        <MapPin size={14} />
                        {company.location || "Location unavailable"}
                      </span>

                      <span>
                        <Users size={14} />
                        {employer.name || "Unknown employer"}
                      </span>
                    </div>

                    <div className="admin-company-mobile-badges">
                      <span
                        className={`admin-company-status ${
                          company.isActive ? "active" : "inactive"
                        }`}
                      >
                        {company.isActive ? "Active" : "Inactive"}
                      </span>

                      <span
                        className={`admin-company-verification ${
                          company.isVerified
                            ? "verified"
                            : "unverified"
                        }`}
                      >
                        {company.isVerified ? "Verified" : "Unverified"}
                      </span>
                    </div>

                    <div className="admin-company-mobile-actions">
                      <button
                        type="button"
                        className={
                          company.isActive
                            ? "admin-company-mobile-deactivate"
                            : "admin-company-mobile-activate"
                        }
                        disabled={
                          actionLoading === `${company._id}-status`
                        }
                        onClick={() =>
                          handleStatusChange(company)
                        }
                      >
                        {company.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>

                      <button
                        type="button"
                        className="admin-company-mobile-verify"
                        disabled={
                          actionLoading ===
                          `${company._id}-verification`
                        }
                        onClick={() =>
                          handleVerificationChange(company)
                        }
                      >
                        {company.isVerified
                          ? "Remove verification"
                          : "Verify company"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="admin-companies-pagination">
              <span>
                Page {pagination.currentPage || page} of {totalPages}
              </span>

              <div>
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    setPage((current) => Math.max(current - 1, 1))
                  }
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(current + 1, totalPages)
                    )
                  }
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedCompany && (
        <div
          className="admin-company-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCompany(null);
            }
          }}
        >
          <div className="admin-company-modal">
            <div className="admin-company-modal-header">
              <div>
                <span>COMPANY INFORMATION</span>
                <h2>Company Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                aria-label="Close company details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-company-modal-body">
              <div className="admin-company-modal-profile">
                <div className="admin-company-modal-logo">
                  {selectedCompany.logo ? (
                    <img
                      src={selectedCompany.logo}
                      alt={`${selectedCompany.name} logo`}
                    />
                  ) : (
                    <Building2 size={30} />
                  )}
                </div>

                <div>
                  <h3>{selectedCompany.name}</h3>
                  <p>{selectedCompany.industry}</p>
                </div>
              </div>

              <div className="admin-company-modal-badges">
                <span
                  className={`admin-company-status ${
                    selectedCompany.isActive ? "active" : "inactive"
                  }`}
                >
                  {selectedCompany.isActive ? "Active" : "Inactive"}
                </span>

                <span
                  className={`admin-company-verification ${
                    selectedCompany.isVerified
                      ? "verified"
                      : "unverified"
                  }`}
                >
                  {selectedCompany.isVerified
                    ? "Verified"
                    : "Unverified"}
                </span>
              </div>

              <div className="admin-company-detail-grid">
                <div>
                  <span>Company email</span>
                  <strong>
                    <Mail size={15} />
                    {selectedCompany.email || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Phone number</span>
                  <strong>
                    {selectedCompany.phone || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Location</span>
                  <strong>
                    <MapPin size={15} />
                    {selectedCompany.location || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Website</span>
                  <strong>
                    {selectedCompany.website ? (
                      <a
                        href={selectedCompany.website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Globe size={15} />
                        Visit website
                      </a>
                    ) : (
                      "Not provided"
                    )}
                  </strong>
                </div>

                <div>
                  <span>Employer</span>
                  <strong>
                    {selectedCompany.employer?.name ||
                      "Unknown employer"}
                  </strong>
                </div>

                <div>
                  <span>Employer email</span>
                  <strong>
                    {selectedCompany.employer?.email ||
                      "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Date registered</span>
                  <strong>
                    {formatDate(selectedCompany.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Last updated</span>
                  <strong>
                    {formatDate(selectedCompany.updatedAt)}
                  </strong>
                </div>
              </div>

              <div className="admin-company-description">
                <span>Company description</span>
                <p>
                  {selectedCompany.description ||
                    "No company description provided."}
                </p>
              </div>
            </div>

            <div className="admin-company-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCompanies;