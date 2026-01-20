import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("name", res.data.user.name || "User");
      localStorage.setItem("userId", res.data.user._id);
      
      navigate("/tasks");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  // Minimalistic styles
  const styles = {
    page: {
      minHeight: "100vh",
      background: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    },
    container: {
      width: "100%",
      maxWidth: "500px"
    },
    card: {
      background: "white",
      borderRadius: "8px",
      padding: "40px 48px",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
      border: "1px solid #e5e7eb"
    },
    header: {
      textAlign: "left",
      marginBottom: "32px"
    },
    title: {
      fontSize: "24px",
      fontWeight: "600",
      color: "#111827",
      marginBottom: "4px"
    },
    subtitle: {
      fontSize: "14px",
      color: "#6b7280",
      fontWeight: "400"
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "24px"
    },
    inputGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px"
    },
    label: {
      fontSize: "14px",
      fontWeight: "500",
      color: "#374151"
    },
    input: {
      width: "100%",
      padding: "12px 16px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      fontSize: "16px",
      color: "#111827",
      backgroundColor: "white",
      transition: "all 0.2s ease",
      outline: "none",
      boxSizing: "border-box"
    },
    inputFocus: {
      borderColor: "#2563eb",
      boxShadow: "0 0 0 1px #2563eb"
    },
    error: {
      color: "#dc2626",
      fontSize: "14px",
      fontWeight: "400",
      padding: "8px 0",
      textAlign: "center"
    },
    submitButton: {
      width: "100%",
      padding: "12px",
      background: "#111827",
      color: "white",
      border: "none",
      borderRadius: "6px",
      fontSize: "14px",
      fontWeight: "500",
      cursor: "pointer",
      transition: "all 0.2s ease",
      marginTop: "8px"
    },
    footer: {
      textAlign: "center",
      marginTop: "32px",
      paddingTop: "24px",
      borderTop: "1px solid #f3f4f6"
    },
    footerText: {
      color: "#6b7280",
      fontSize: "14px"
    },
    footerLink: {
      color: "#111827",
      fontWeight: "500",
      textDecoration: "none"
    },
    loadingSpinner: {
      width: "16px",
      height: "16px",
      border: "2px solid rgba(255, 255, 255, 0.3)",
      borderTopColor: "white",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
      display: "inline-block",
      marginRight: "8px"
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          {/* Header */}
          <div style={styles.header}>
            <h1 style={styles.title}>Sign in</h1>
            <p style={styles.subtitle}>Welcome back to TaskBlog</p>
          </div>

          {/* Form */}
          <form style={styles.form} onSubmit={submit}>
            {/* Email Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={styles.input}
                onFocus={(e) => {
                  e.target.style.borderColor = "#2563eb";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#d1d5db";
                }}
                disabled={loading}
              />
            </div>

            {/* Password Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={styles.input}
                onFocus={(e) => {
                  e.target.style.borderColor = "#2563eb";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#d1d5db";
                }}
                disabled={loading}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div style={styles.error}>
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              style={styles.submitButton}
              disabled={loading || !form.email || !form.password}
            >
              {loading ? (
                <>
                  <span style={styles.loadingSpinner}></span>
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Footer */}
          <div style={styles.footer}>
            <p style={styles.footerText}>
              Don't have an account?{" "}
              <Link to="/register" style={styles.footerLink}>
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
          
          a:hover {
            text-decoration: underline;
          }
          
          @media (max-width: 640px) {
            .card {
              padding: 32px !important;
              max-width: 400px !important;
              margin: 0 auto;
            }
          }
        `}
      </style>
    </div>
  );
}