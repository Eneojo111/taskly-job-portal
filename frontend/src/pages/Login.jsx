import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPages.css";

const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((item) => item.message).join(", ");
  }

  return data?.message || error.message || "Unable to sign in. Please try again.";
};

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const destination = location.state?.from?.pathname || "/dashboard";

  if (isAuthenticated) {
    return (
      <div className="auth-redirect">
        <p>You are already signed in.</p>
        <Link to="/dashboard">Go to dashboard</Link>
      </div>
    );
  }

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link to="/" className="auth-brand">
          taskly<span>.</span>
        </Link>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">YOUR CAREER JOURNEY</span>
          <h1>Find the opportunity that moves you forward.</h1>
          <p>
            Discover opportunities, connect with employers, and take
            the next step in your professional journey.
          </p>

          <div className="auth-brand-decoration">
            <div className="decoration-card">
              <span className="decoration-icon">✦</span>
              <div>
                <strong>Your next chapter starts here.</strong>
                <small>Make your next career move with Taskly.</small>
              </div>
            </div>
          </div>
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
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Sign in to Taskly</h2>
            <p>Enter your account details to continue.</p>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="password">Password</label>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              <div className="password-input">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </p>

          <Link to="/" className="auth-back-home">
            ← Back to homepage
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Login;
