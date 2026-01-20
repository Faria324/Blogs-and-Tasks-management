import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    
    try {
      await API.post("/auth/register", form);
      setMessage("Registration successful! You can now login.");
      
      // Auto-navigate to login after 2 seconds
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Minimalistic styles matching login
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
      gap: "20px"
    },
    inputGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px"
    },
    label: {
      fontSize: "14px",
      fontWeight: "500",
      color: "#374151",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    },
    optional: {
      fontSize: "12px",
      color: "#9ca3af",
      fontWeight: "400"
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
      borderColor: "#2563eb"
    },
    message: {
      padding: "12px 16px",
      borderRadius: "6px",
      fontSize: "14px",
      fontWeight: "400",
      textAlign: "center",
      marginBottom: "16px"
    },
    successMessage: {
      background: "#f0fdf4",
      color: "#166534",
      border: "1px solid #bbf7d0"
    },
    errorMessage: {
      background: "#fef2f2",
      color: "#991b1b",
      border: "1px solid #fecaca"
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
    },
    passwordHint: {
      fontSize: "12px",
      color: "#6b7280",
      marginTop: "4px",
      paddingLeft: "4px"
    },
    terms: {
      fontSize: "12px",
      color: "#6b7280",
      textAlign: "center",
      marginTop: "20px"
    },
    termsLink: {
      color: "#2563eb",
      textDecoration: "none"
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          {/* Header */}
          <div style={styles.header}>
            <h1 style={styles.title}>Create account</h1>
            <p style={styles.subtitle}>Join TaskBlog to get started</p>
          </div>

          {/* Message */}
          {message && (
            <div style={{
              ...styles.message,
              ...(message.includes("successful") ? styles.successMessage : styles.errorMessage)
            }}>
              {message}
            </div>
          )}

          {/* Form */}
          <form style={styles.form} onSubmit={submit}>
            {/* Name Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Full name
                <span style={styles.optional}></span>
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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

            {/* Email Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Email
                <span style={styles.optional}></span>
              </label>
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
              <label style={styles.label}>
                Password
                <span style={styles.optional}>At least 8 characters</span>
              </label>
              <input
                type="password"
                placeholder="Create a password"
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
              <div style={styles.passwordHint}>
                Use at least 8 characters with a mix of letters and numbers
              </div>
            </div>

            {/* Terms */}
            <div style={styles.terms}>
              By creating an account, you agree to our{" "}
              <Link to="/terms" style={styles.termsLink}>Terms of Service</Link>{" "}
              and{" "}
              <Link to="/privacy" style={styles.termsLink}>Privacy Policy</Link>.
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              style={styles.submitButton}
              disabled={loading || !form.name || !form.email || !form.password}
            >
              {loading ? (
                <>
                  <span style={styles.loadingSpinner}></span>
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          {/* Footer */}
          <div style={styles.footer}>
            <p style={styles.footerText}>
              Already have an account?{" "}
              <Link to="/login" style={styles.footerLink}>
                Sign in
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