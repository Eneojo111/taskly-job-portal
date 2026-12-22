import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserRound,
  Briefcase,
  ShieldCheck,
  Mail,
  Phone,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  UserCheck,
  UserX,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getAdminUsers,
  updateAdminUserStatus,
  updateAdminUserRole,
} from "../services/adminUserService";

import "./AdminUsers.css";

const roleOptions = [
  { value: "jobSeeker", label: "Job Seeker" },
  { value: "employer", label: "Employer" },
  { value: "recruiter", label: "Recruiter" },
  { value: "admin", label: "Admin" },
];

const formatRole = (role = "") => {
  const roleLabels = {
    jobSeeker: "Job Seeker",
    employer: "Employer",
    recruiter: "Recruiter",
    admin: "Admin",
  };

  return roleLabels[role] || role;
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Unavailable";

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

const AdminUsers = () => {
  const { user } = useAuth();

  const currentUserId = user?._id || user?.id;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [pagination, setPagination] = useState({
    totalUsers: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getAdminUsers({
          page: pagination.currentPage,
          limit: pagination.limit,
          search: searchTerm.trim(),
          role: roleFilter,
          status: statusFilter,
        });

        setUsers(response.users || []);

        setPagination((previous) => ({
          ...previous,
          ...(response.pagination || {}),
        }));
      } catch (requestError) {
        setError(
          requestError?.response?.data?.message ||
            "Unable to retrieve users. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      pagination.currentPage,
      pagination.limit,
      searchTerm,
      roleFilter,
      statusFilter,
    ]
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [fetchUsers]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);

    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const handleRoleFilterChange = (event) => {
    setRoleFilter(event.target.value);

    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);

    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const handlePageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === pagination.currentPage
    ) {
      return;
    }

    setPagination((previous) => ({
      ...previous,
      currentPage: nextPage,
    }));
  };

  const handleRefresh = () => {
    fetchUsers(true);
  };

  // ACTIVATE OR DEACTIVATE ACCOUNT
  const handleToggleStatus = async (selectedUser) => {
    const nextStatus = !selectedUser.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${selectedUser.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(selectedUser._id);
      setError("");
      setSuccess("");

      const response = await updateAdminUserStatus(
        selectedUser._id,
        nextStatus
      );

      const updatedUser = response.user;

      setUsers((previous) =>
        previous.map((item) =>
          item._id === selectedUser._id
            ? { ...item, ...updatedUser }
            : item
        )
      );

      setSuccess(
        `${selectedUser.name}'s account has been ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          `Unable to ${action} this account.`
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  // CHANGE USER ROLE
  const handleRoleChange = async (selectedUser, nextRole) => {
    if (!nextRole || nextRole === selectedUser.role) return;

    const confirmed = window.confirm(
      `Are you sure you want to change ${selectedUser.name}'s role from ${formatRole(
        selectedUser.role
      )} to ${formatRole(nextRole)}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(selectedUser._id);
      setError("");
      setSuccess("");

      const response = await updateAdminUserRole(
        selectedUser._id,
        nextRole
      );

      const updatedUser = response.user;

      setUsers((previous) =>
        previous.map((item) =>
          item._id === selectedUser._id
            ? { ...item, ...updatedUser }
            : item
        )
      );

      setSuccess(
        `${selectedUser.name}'s role has been changed to ${formatRole(
          nextRole
        )}.`
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Unable to update this user's role."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const activeUsers = users.filter((item) => item.isActive).length;
  const inactiveUsers = users.filter((item) => !item.isActive).length;

  const jobSeekers = users.filter(
    (item) => item.role === "jobSeeker"
  ).length;

  const employers = users.filter(
    (item) => item.role === "employer"
  ).length;

  return (
    <div className="admin-users-page">
      <div className="admin-users-header">
        <div>
          <span className="admin-users-eyebrow">
            PLATFORM ADMINISTRATION
          </span>

          <h2>User Management</h2>

          <p>
            Manage registered Taskly users, account access and user roles.
          </p>
        </div>

        <button
          type="button"
          className="admin-users-refresh"
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "admin-users-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="admin-users-stats">
        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon total">
            <Users size={21} />
          </div>

          <div>
            <span>Total registered users</span>
            <strong>{pagination.totalUsers}</strong>
          </div>
        </article>

        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon active">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active users on page</span>
            <strong>{activeUsers}</strong>
          </div>
        </article>

        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon inactive">
            <UserX size={21} />
          </div>

          <div>
            <span>Inactive users on page</span>
            <strong>{inactiveUsers}</strong>
          </div>
        </article>

        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon jobseekers">
            <UserRound size={21} />
          </div>

          <div>
            <span>Job seekers on page</span>
            <strong>{jobSeekers}</strong>
          </div>
        </article>

        <article className="admin-users-stat-card">
          <div className="admin-users-stat-icon employers">
            <Briefcase size={21} />
          </div>

          <div>
            <span>Employers on page</span>
            <strong>{employers}</strong>
          </div>
        </article>
      </div>

      <section className="admin-users-panel">
        <div className="admin-users-panel-heading">
          <div>
            <h3>Registered users</h3>
            <p>
              View and manage all accounts registered on Taskly.
            </p>
          </div>

          <span className="admin-users-count">
            {pagination.totalUsers} users
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-users-toolbar">
          <div className="admin-users-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>

          <select
            value={roleFilter}
            onChange={handleRoleFilterChange}
            aria-label="Filter by user role"
          >
            <option value="all">All roles</option>

            {roleOptions.map((role) => (
              <option value={role.value} key={role.value}>
                {role.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={handleStatusFilterChange}
            aria-label="Filter by account status"
          >
            <option value="all">All account statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && (
          <div className="admin-users-alert error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="admin-users-alert success" role="status">
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className="admin-users-loading">
            <div className="admin-users-spinner" />
            <p>Loading registered users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="admin-users-empty">
            <Users size={35} />

            <h3>No users found</h3>

            <p>
              No accounts match your current search or filter settings.
            </p>
          </div>
        ) : (
          <>
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Account status</th>
                    <th>Manage role</th>
                    <th>Account action</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((item) => {
                    const isCurrentUser =
                      currentUserId &&
                      String(item._id) === String(currentUserId);

                    const isUpdating =
                      updatingUserId === item._id;

                    return (
                      <tr key={item._id}>
                        <td>
                          <div className="admin-users-user-cell">
                            <div className="admin-users-avatar">
                              {item.profileImage ? (
                                <img
                                  src={item.profileImage}
                                  alt={item.name}
                                />
                              ) : (
                                getInitials(item.name)
                              )}
                            </div>

                            <div>
                              <strong>{item.name}</strong>

                              {isCurrentUser && (
                                <span className="admin-users-you">
                                  You
                                </span>
                              )}

                              {item.company?.name && (
                                <small>{item.company.name}</small>
                              )}
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-users-contact">
                            <span>
                              <Mail size={14} />
                              {item.email}
                            </span>

                            {item.phone && (
                              <span>
                                <Phone size={14} />
                                {item.phone}
                              </span>
                            )}
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-users-role role-${item.role}`}
                          >
                            {formatRole(item.role)}
                          </span>
                        </td>

                        <td>
                          <span className="admin-users-date">
                            <CalendarDays size={14} />
                            {formatDate(item.createdAt)}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-users-status ${
                              item.isActive ? "active" : "inactive"
                            }`}
                          >
                            <span />
                            {item.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <select
                            className="admin-users-role-select"
                            value={item.role}
                            disabled={isCurrentUser || isUpdating}
                            onChange={(event) =>
                              handleRoleChange(item, event.target.value)
                            }
                            aria-label={`Change role for ${item.name}`}
                          >
                            {roleOptions.map((role) => (
                              <option
                                value={role.value}
                                key={role.value}
                              >
                                {role.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`admin-users-action ${
                              item.isActive ? "deactivate" : "activate"
                            }`}
                            disabled={isCurrentUser || isUpdating}
                            onClick={() => handleToggleStatus(item)}
                          >
                            {isUpdating
                              ? "Updating..."
                              : item.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="admin-users-mobile-list">
              {users.map((item) => {
                const isCurrentUser =
                  currentUserId &&
                  String(item._id) === String(currentUserId);

                const isUpdating = updatingUserId === item._id;

                return (
                  <article
                    className="admin-users-mobile-card"
                    key={item._id}
                  >
                    <div className="admin-users-mobile-heading">
                      <div className="admin-users-user-cell">
                        <div className="admin-users-avatar">
                          {item.profileImage ? (
                            <img src={item.profileImage} alt={item.name} />
                          ) : (
                            getInitials(item.name)
                          )}
                        </div>

                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.email}</small>
                        </div>
                      </div>

                      <span
                        className={`admin-users-status ${
                          item.isActive ? "active" : "inactive"
                        }`}
                      >
                        <span />
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="admin-users-mobile-details">
                      <span>
                        Role: <strong>{formatRole(item.role)}</strong>
                      </span>

                      <span>
                        Joined: <strong>{formatDate(item.createdAt)}</strong>
                      </span>

                      {item.phone && (
                        <span>
                          Phone: <strong>{item.phone}</strong>
                        </span>
                      )}
                    </div>

                    <div className="admin-users-mobile-actions">
                      <select
                        value={item.role}
                        disabled={isCurrentUser || isUpdating}
                        onChange={(event) =>
                          handleRoleChange(item, event.target.value)
                        }
                        aria-label={`Change role for ${item.name}`}
                      >
                        {roleOptions.map((role) => (
                          <option value={role.value} key={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className={`admin-users-action ${
                          item.isActive ? "deactivate" : "activate"
                        }`}
                        disabled={isCurrentUser || isUpdating}
                        onClick={() => handleToggleStatus(item)}
                      >
                        {isUpdating
                          ? "Updating..."
                          : item.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* PAGINATION */}
            <div className="admin-users-pagination">
              <span>
                Page {pagination.currentPage} of{" "}
                {pagination.totalPages || 1}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.currentPage - 1)
                  }
                  disabled={pagination.currentPage <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.currentPage + 1)
                  }
                  disabled={
                    pagination.currentPage >= pagination.totalPages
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

      <div className="admin-users-security-note">
        <ShieldCheck size={18} />

        <p>
          Your administrator account cannot be modified from this
          page. Account and role changes are protected by server-side
          administrator permissions.
        </p>
      </div>
    </div>
  );
};

export default AdminUsers;