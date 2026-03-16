import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation(); // reads state passed from navigate()
  const { login, isLoggedIn } = useAuth();

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Message passed from other pages e.g. "Please sign in to add items to cart"
  const redirectMessage = location.state?.message || "";

  if (isLoggedIn) { navigate("/"); return null; }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(formData);
    if (result.success) {
      // Go back to where they came from, or homepage
      const from = location.state?.from || "/";
      navigate(from);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <Link to="/" className="login-logo">amazon<span>.</span></Link>

      {/* Redirect message (e.g. "Please sign in to add to cart") */}
      {redirectMessage && (
        <div className="login-redirect-msg">
          🔒 {redirectMessage}
        </div>
      )}

      <div className="login-card">
        <h1 className="login-title">Sign in</h1>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username" type="text" name="username"
              value={formData.username} onChange={handleChange}
              required autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password" type="password" name="password"
              value={formData.password} onChange={handleChange}
              required
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Signing in..." : "Continue"}
          </button>
        </form>

        <p className="login-terms">
          By continuing, you agree to Amazon's{" "}
          <a href="#terms">Conditions of Use</a> and{" "}
          <a href="#privacy">Privacy Notice</a>.
        </p>
      </div>

      <div className="login-divider"><span>New to our store?</span></div>

      <Link to="/register" className="login-create-btn">
        Create your Amazon account
      </Link>

      <div className="login-footer">
        <a href="#conditions">Conditions of Use</a>
        <a href="#privacy">Privacy Notice</a>
        <a href="#help">Help</a>
      </div>
      <p className="login-copyright">© 2024, Amazon.com, Inc. or its affiliates</p>
    </div>
  );
};

export default Login;