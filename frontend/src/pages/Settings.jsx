import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  changePassword,
  deactivateAccount,
} from "../services/userService";
import {
  ShieldCheck,
  LockKeyhole,
  AlertTriangle,
  Eye,
  EyeOff,
  LoaderCircle,
  LogOut,
} from "lucide-react";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [deactivationPassword, setDeactivationPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showDeactivationPassword, setShowDeactivationPassword] =
    useState(false);

  const [changingPassword, setChangingPassword] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [accountMessage, setAccountMessage] = useState("");
  const [accountError, setAccountError] = useState("");

  const getErrorMessage = (error, fallback) => {
    return (
      error.response?.data?.message ||
      error.response?.data?.errors?.[0]?.message ||
      error.message ||
      fallback
    );
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setPasswordError("Please complete all password fields.");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setPasswordError(
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("Your new passwords do not match.");
      return;
    }

    if (
      passwordData.currentPassword === passwordData.newPassword
    ) {
      setPasswordError(
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setChangingPassword(true);

      const response = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordMessage(
        response.message || "Password changed successfully."
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setPasswordError(
        getErrorMessage(error, "Unable to change your password.")
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeactivateAccount = async (event) => {
    event.preventDefault();

    setAccountMessage("");
    setAccountError("");

    if (!deactivationPassword.trim()) {
      setAccountError("Please enter your password.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to deactivate your Taskly account? You will be logged out and will no longer be able to use your account."
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeactivating(true);

      const response = await deactivateAccount(deactivationPassword);

      setAccountMessage(
        response.message || "Your account has been deactivated."
      );

      setDeactivationPassword("");

      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setAccountError(
        getErrorMessage(error, "Unable to deactivate your account.")
      );
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <div className="taskly-settings">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">ACCOUNT PREFERENCES</span>
          <h1>Settings</h1>
          <p>
            Manage your password, account security, and account status.
          </p>
        </div>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <LockKeyhole size={21} />
          </div>

          <div>
            <h2>Password and authentication</h2>
            <p>Keep your Taskly account secure.</p>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-heading">
            <div>
              <h3>Change password</h3>
              <p>
                Use a strong password that you do not use on other
                websites.
              </p>
            </div>

            <ShieldCheck size={23} className="settings-card-icon" />
          </div>

          {passwordMessage && (
            <div className="settings-alert settings-alert-success">
              {passwordMessage}
            </div>
          )}

          {passwordError && (
            <div className="settings-alert settings-alert-error">
              {passwordError}
            </div>
          )}

          <form onSubmit={handleChangePassword}>
            <div className="settings-form-group">
              <label htmlFor="currentPassword">
                Current password
              </label>

              <div className="settings-password-input">
                <input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="settings-password-toggle"
                  onClick={() =>
                    setShowCurrentPassword((previous) => !previous)
                  }
                  aria-label={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                >
                  {showCurrentPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="settings-form-group">
              <label htmlFor="newPassword">New password</label>

              <div className="settings-password-input">
                <input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="settings-password-toggle"
                  onClick={() =>
                    setShowNewPassword((previous) => !previous)
                  }
                  aria-label={
                    showNewPassword
                      ? "Hide new password"
                      : "Show new password"
                  }
                >
                  {showNewPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <small>Minimum of 8 characters.</small>
            </div>

            <div className="settings-form-group">
              <label htmlFor="confirmPassword">
                Confirm new password
              </label>

              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm your new password"
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              className="settings-primary-button"
              disabled={changingPassword}
            >
              {changingPassword ? (
                <>
                  <LoaderCircle size={17} className="settings-spinner" />
                  Updating password...
                </>
              ) : (
                "Update password"
              )}
            </button>
          </form>

          <p className="settings-security-note">
            <ShieldCheck size={16} />
            You will need to log in again after changing your password.
          </p>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2>Account security</h2>
            <p>Information about protecting your account.</p>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-security-item">
            <div className="settings-security-item-icon">
              <LockKeyhole size={19} />
            </div>

            <div>
              <h3>Password protection</h3>
              <p>
                Your password is securely handled by the Taskly
                authentication system.
              </p>
            </div>
          </div>

          <div className="settings-security-item">
            <div className="settings-security-item-icon">
              <ShieldCheck size={19} />
            </div>

            <div>
              <h3>Authenticated access</h3>
              <p>
                Your account endpoints require authentication before
                allowing access to protected information.
              </p>
            </div>
          </div>

          <div className="settings-security-item">
            <div className="settings-security-item-icon">
              <LogOut size={19} />
            </div>

            <div>
              <h3>Session management</h3>
              <p>
                Always log out when using a shared or public computer.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="settings-section settings-danger-section">
        <div className="settings-section-heading">
          <div className="settings-icon settings-danger-icon">
            <AlertTriangle size={21} />
          </div>

          <div>
            <h2>Account management</h2>
            <p>Manage the status of your Taskly account.</p>
          </div>
        </div>

        <div className="settings-card settings-danger-card">
          <div className="settings-card-heading">
            <div>
              <h3>Deactivate account</h3>
              <p>
                Deactivating your account prevents you from accessing
                your account until it is reactivated through an
                appropriate account recovery process.
              </p>
            </div>

            <AlertTriangle
              size={23}
              className="settings-danger-card-icon"
            />
          </div>

          {accountMessage && (
            <div className="settings-alert settings-alert-success">
              {accountMessage}
            </div>
          )}

          {accountError && (
            <div className="settings-alert settings-alert-error">
              {accountError}
            </div>
          )}

          <form onSubmit={handleDeactivateAccount}>
            <div className="settings-form-group">
              <label htmlFor="deactivationPassword">
                Confirm your password
              </label>

              <div className="settings-password-input">
                <input
                  id="deactivationPassword"
                  type={
                    showDeactivationPassword ? "text" : "password"
                  }
                  value={deactivationPassword}
                  onChange={(event) =>
                    setDeactivationPassword(event.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="settings-password-toggle"
                  onClick={() =>
                    setShowDeactivationPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showDeactivationPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showDeactivationPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="settings-danger-button"
              disabled={deactivating}
            >
              {deactivating ? (
                <>
                  <LoaderCircle size={17} className="settings-spinner" />
                  Deactivating account...
                </>
              ) : (
                "Deactivate account"
              )}
            </button>
          </form>

          <p className="settings-danger-note">
            This action changes your account status and logs you out.
            Make sure you want to proceed before confirming.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Settings;