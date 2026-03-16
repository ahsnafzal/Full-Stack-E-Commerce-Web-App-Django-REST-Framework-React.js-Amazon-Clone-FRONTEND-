import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axios";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

const Register = () => {
  const navigate = useNavigate();
  const { login, isLoggedIn } = useAuth();

  // ── State ─────────────────────────────────────────────────
  // Field names MUST match what your Django UserSerializer expects:
  // username, email, password, password2
  const [formData, setFormData] = useState({
    username:  "",
    email:     "",
    password:  "",
    password2: "",   // ← was "confirmPassword" before — changed to match backend
  });

  const [errors,       setErrors]       = useState({});  // field-level errors
  const [generalError, setGeneralError] = useState("");   // top-level error
  const [loading,      setLoading]      = useState(false);

  // Already logged in → go home
  if (isLoggedIn) { navigate("/"); return null; }

  // ── Input handler ─────────────────────────────────────────
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear this field's error as the user types
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
    setGeneralError("");
  };

  // ── Frontend validation ───────────────────────────────────
  // Catches obvious mistakes instantly WITHOUT hitting the API
  const validate = () => {
    const e = {};
    if (!formData.username.trim())
      e.username = "Username is required.";
    else if (formData.username.length < 3)
      e.username = "Username must be at least 3 characters.";
    else if (!/^[a-zA-Z0-9_]+$/.test(formData.username))
      e.username = "Only letters, numbers, and underscores allowed.";

    if (!formData.email.trim())
      e.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      e.email = "Enter a valid email address.";

    if (!formData.password)
      e.password = "Password is required.";
    else if (formData.password.length < 6)
      e.password = "Password must be at least 6 characters.";

    if (!formData.password2)
      e.password2 = "Please confirm your password.";
    else if (formData.password !== formData.password2)
      e.password2 = "Passwords do not match.";

    return e;
  };

  // ── Submit ────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError("");

    // Step 1: Run frontend validation first
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      // Step 2: POST to Django
      // Your UserSerializer expects exactly these 4 fields:
      // username, email, password, password2
      await axiosInstance.post("/product/user/", {
        username:  formData.username,
        email:     formData.email,
        password:  formData.password,
        password2: formData.password2,  // ← Django checks these match on backend too
      });

      // Step 3: Auto-login after successful registration
      // User shouldn't have to sign in manually right after signing up
      // ✅ New — goes to login page after registration
// ✅ New — goes to login page after registration
      navigate("/login", {
        state: { message: "Account created successfully! Please sign in." }
      });

    } catch (err) {
      // Step 4: Map Django's errors to the correct fields
      // Django returns: { "username": ["This username is already taken."] }
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const fieldErrors = {};
        if (data.username)  fieldErrors.username  = data.username[0];
        if (data.email)     fieldErrors.email     = data.email[0];
        if (data.password)  fieldErrors.password  = data.password[0];
        if (data.password2) fieldErrors.password2 = data.password2[0];

        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
        } else {
          setGeneralError(data.detail || "Registration failed. Please try again.");
        }
      } else {
        setGeneralError("Cannot connect to server. Is Django running?");
      }
    }
    setLoading(false);
  };

  // ── Password strength bar ─────────────────────────────────
  const getStrength = () => {
    const p = formData.password;
    if (!p) return null;
    if (p.length < 6)                              return { label: "Too short", color: "#c40000", width: "20%" };
    if (p.length < 8)                              return { label: "Weak",      color: "#ff9900", width: "40%" };
    if (!/[A-Z]/.test(p) || !/[0-9]/.test(p))     return { label: "Medium",    color: "#f0c14b", width: "65%" };
    return                                                { label: "Strong",    color: "#067d62", width: "100%" };
  };
  const strength = getStrength();

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="login-page">
      <Link to="/" className="login-logo">amazon<span>.</span></Link>

      <div className="login-card">
        <h1 className="login-title">Create account</h1>

        {/* General error (e.g. server down) */}
        {generalError && <div className="login-error">{generalError}</div>}

        <form onSubmit={handleSubmit} className="login-form">

          {/* Username */}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username" type="text" name="username"
              value={formData.username} onChange={handleChange}
              placeholder="Choose a username"
              autoFocus
              style={errors.username ? { borderColor: "#c40000" } : {}}
            />
            {errors.username
              ? <span style={errStyle}>⚠ {errors.username}</span>
              : <span style={hintStyle}>Letters, numbers, underscores only</span>
            }
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email" type="email" name="email"
              value={formData.email} onChange={handleChange}
              placeholder="your@email.com"
              style={errors.email ? { borderColor: "#c40000" } : {}}
            />
            {errors.email && <span style={errStyle}>⚠ {errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password" type="password" name="password"
              value={formData.password} onChange={handleChange}
              placeholder="At least 6 characters"
              style={errors.password ? { borderColor: "#c40000" } : {}}
            />
            {/* Strength bar — appears as user types */}
            {strength && (
              <div style={{ marginTop: "5px" }}>
                <div style={{ height: "4px", background: "#e7e7e7", borderRadius: "2px" }}>
                  <div style={{
                    height: "100%", width: strength.width, borderRadius: "2px",
                    background: strength.color, transition: "width 0.3s, background 0.3s"
                  }}/>
                </div>
                <span style={{ fontSize: "11px", color: strength.color, fontWeight: 600 }}>
                  {strength.label}
                </span>
              </div>
            )}
            {errors.password && <span style={errStyle}>⚠ {errors.password}</span>}
          </div>

          {/* Confirm Password — name="password2" matches Django field */}
          <div className="form-group">
            <label htmlFor="password2">Re-enter password</label>
            <input
              id="password2" type="password" name="password2"
              value={formData.password2} onChange={handleChange}
              placeholder="Confirm your password"
              style={errors.password2 ? { borderColor: "#c40000" } : {}}
            />
            {/* Live match indicator */}
            {formData.password2 && (
              <span style={{
                fontSize: "12px", marginTop: "3px", display: "block",
                color: formData.password === formData.password2 ? "#067d62" : "#c40000"
              }}>
                {formData.password === formData.password2 ? "✓ Passwords match" : "✗ Passwords do not match"}
              </span>
            )}
            {errors.password2 && <span style={errStyle}>⚠ {errors.password2}</span>}
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Creating account..." : "Continue"}
          </button>
        </form>

        <p className="login-terms">
          By creating an account, you agree to Amazon's{" "}
          <a href="#terms">Conditions of Use</a> and{" "}
          <a href="#privacy">Privacy Notice</a>.
        </p>

        <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e7e7e7", fontSize: "14px" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#0066c0", textDecoration: "none" }}>Sign in →</Link>
        </div>
      </div>

      <div className="login-footer">
        <a href="#conditions">Conditions of Use</a>
        <a href="#privacy">Privacy Notice</a>
        <a href="#help">Help</a>
      </div>
      <p className="login-copyright">© 2024, Amazon.com, Inc. or its affiliates</p>
    </div>
  );
};

// Tiny style objects — avoids repeating inline styles
const errStyle  = { fontSize: "12px", color: "#c40000", marginTop: "3px", display: "block" };
const hintStyle = { fontSize: "11px", color: "#767676", marginTop: "2px", display: "block" };

export default Register;