// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Login.css";

import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

import logo from "../assets/leaflogo.png";
import heroImg from "../assets/login_crop.jpg";

function Login() {
  const navigate = useNavigate();
  const { languageData } = useLanguage() || {}; // safe destructuring
  const { login, setPersistenceForRemember } = useAuth();

  // Default fallback values
  const defaultText = {
    appName: "Agro Suvidha",
    step2: "Step 2",
    welcome: "Namaste!",
    subtitle: "Please login to continue",
    loginTitle: "Login",
    email: "Email",
    phone: "Phone",
    password: "Password",
    enterPassword: "Enter your password",
    rememberMe: "Remember Me",
    forgotPassword: "Forgot Password?",
    login: "Login",
    noAccount: "Don't have an account?",
    signUp: "Sign Up",
    errors: {
      fillAll: "Please fill all fields",
      invalidPhone: "Phone login is not implemented. Please use Email.",
    },
  };

  const text = { ...defaultText, ...languageData };

  const [isEmail, setIsEmail] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    emailOrPhone: "",
    password: "",
  });

  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleInput = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setError("");

    // Basic validation
    if (!form.emailOrPhone || !form.password) {
      setError(text.errors.fillAll);
      return;
    }

    if (!isEmail) {
      // Phone sign-in requires a different flow (recaptcha + verification)
      setError(text.errors.invalidPhone);
      return;
    }

    setLoading(true);
    try {
      // set persistence (local vs session) BEFORE login
      try {
        await setPersistenceForRemember(remember);
      } catch (persistErr) {
        // non-fatal: log but continue to attempt login
        console.warn("Could not set persistence:", persistErr);
      }

      // perform email/password login
      await login(form.emailOrPhone, form.password);

      // on success navigate to dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      // Friendly error messages for common Firebase errors
      let message = "Failed to sign in.";
      if (err?.code === "auth/invalid-email") message = "Invalid Email-ID";
      else if (err?.code === "auth/user-not-found") message = "No user found with this email.";
      else if (err?.code === "auth/wrong-password") message = "Incorrect password.";
      else if (err?.code === "auth/invalid-credential") message = "Invalid Email-ID";
      else if (err?.message) message = err.message;
      setError(message);
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* HEADER SECTION */}
      <div className="login-header">
        <div className="login-logo">
          <img src={logo} alt="logo" />
          <h1>{text.appName}</h1>
        </div>
        {/*<div className="login-badge">{text.step2}</div>*/}
      </div>

      {/* HERO SECTION */}
      <div className="login-hero">
        <img src={heroImg} alt="Smart Farming" />
        <div className="login-hero-overlay">
          <div>
            <h1>{text.welcome}</h1>
            <p>{text.subtitle}</p>
          </div>
        </div>
      </div>

      {/* LOGIN CARD */}
      <form className="login-card" onSubmit={handleLogin}>
        <h3>{text.loginTitle}</h3>

        {/* ERROR MODAL POPUP */}
        {showErrorModal && (
          <div className="modal-overlay">
            <div className="error-modal">
              <h2>Invalid Email</h2>
              <p>This email address is not available. Choose a different address.</p>
              <button
                type="button"
                className="modal-ok-btn"
                onClick={() => setShowErrorModal(false)}
              >
                OK
              </button>
            </div>
          </div>
        )}

        {/* TOGGLE EMAIL / PHONE */}
        <div className="login-toggle-buttons">
          <button
            type="button"
            className={isEmail ? "active" : ""}
            onClick={() => setIsEmail(true)}
          >
            {text.email}
          </button>

          <button
            type="button"
            className={!isEmail ? "active" : ""}
            onClick={() => setIsEmail(false)}
          >
            {text.phone}
          </button>
        </div>

        {/* INPUT FIELD */}
        <div className="login-form-group">
          <label>{isEmail ? text.email : text.phone}</label>
          <input
            type={isEmail ? "email" : "tel"}
            name="emailOrPhone"
            placeholder={isEmail ? "farmer@example.com" : "+91 98765 43210"}
            value={form.emailOrPhone}
            onChange={handleInput}
            autoComplete={isEmail ? "email" : "tel"}
            required
          />
        </div>

        {/* PASSWORD */}
        <div className="login-form-group">
          <label>{text.password}</label>

          <div className="login-password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder={text.enterPassword}
              value={form.password}
              onChange={handleInput}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="password-toggle-btn"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "👁" : "👁‍🗨"}
            </button>
          </div>
        </div>

        {/* OPTIONS */}
        <div className="login-options">
          <label>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>{text.rememberMe}</span>
          </label>

          <Link to="/forgot-password">{text.forgotPassword}</Link>
        </div>

        {/* LOGIN BUTTON */}
        <button className="login-btn" disabled={loading} type="submit">
          {loading ? "Signing in..." : text.login}
        </button>

        {/* SIGNUP */}
        <div className="login-signup">
          <span>{text.noAccount}</span>
          <Link to="/signup">{text.signUp}</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;