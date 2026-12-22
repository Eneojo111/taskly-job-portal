import { Link } from "react-router-dom";
import "./AuthPages.css";

const ForgotPassword = () => {
  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link to="/" className="auth-brand">
          taskly<span>.</span>
        </Link>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">ACCOUNT SUPPORT</span>
          <h1>Your account, your opportunities.</h1>
          <p>
            Taskly helps you stay connected to your professional
            journey and the opportunities ahead.
          </p>
        </div>

        <span className="auth-copyright">
          © {new Date().getFullYear()} Taskly. All rights reserved.
        </span>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <Link to="/" className="auth-mobile-brand">
            taskly<span>.</span>
          </Link>

          <div className="auth-heading">
            <span className="auth-eyebrow">PASSWORD HELP</span>
            <h2>Forgot your password?</h2>
            <p>
              Password recovery is not available yet because the
              backend password-reset feature has not been implemented.
            </p>
          </div>

          <div className="auth-error">
            You can currently return to the sign-in page. We will
            connect password recovery after its backend endpoint is built.
          </div>

          <Link to="/login" className="auth-submit">
            Return to sign in
          </Link>

          <Link to="/" className="auth-back-home">
            ← Back to homepage
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ForgotPassword;
