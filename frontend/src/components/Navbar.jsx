import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Navbar({ onAuthPage }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const userName = localStorage.getItem("name") || "User";
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Check if current route is active
  const isActive = (path) => {
    return location.pathname === path ? "active" : "";
  };

  // Navbar styles - Transparent Purple Gradient
  const styles = {
    navbar: {
      position: "sticky",
      top: 0,
      zIndex: 1000,
      background: "linear-gradient(135deg, rgba(59, 39, 73, 0.51) 0%, rgba(78, 70, 229, 0.42) 100%)",
      backdropFilter: "blur(20px)",
      boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
      borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
    },
    container: {
      maxWidth: "1280px",
      margin: "0 auto",
      padding: "0 24px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      height: "72px"
    },
    navLeft: {
      display: "flex",
      alignItems: "center",
      gap: "48px"
    },
    logo: {
      fontSize: "24px",
      fontWeight: "800",
      color: "white",
      textDecoration: "none",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      letterSpacing: "-0.5px",
      background: "rgba(255, 255, 255, 0.1)",
      padding: "10px 20px",
      borderRadius: "12px",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255, 255, 255, 0.15)"
    },
    logoIcon: {
      fontSize: "20px",
      fontWeight: "600"
    },
    navLinks: {
      display: "flex",
      alignItems: "center",
      gap: "2px",
      background: "rgba(255, 255, 255, 0.08)",
      padding: "4px",
      borderRadius: "10px",
      backdropFilter: "blur(10px)"
    },
    navLink: {
      color: "rgba(255, 255, 255, 0.8)",
      textDecoration: "none",
      fontSize: "14px",
      fontWeight: "500",
      padding: "10px 20px",
      borderRadius: "8px",
      transition: "all 0.3s ease",
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "10px"
    },
    activeNavLink: {
      color: "white",
      background: "rgba(255, 255, 255, 0.15)",
      boxShadow: "0 4px 20px rgba(255, 255, 255, 0.1)"
    },
    navLinkUnderline: {
      position: "absolute",
      bottom: "-2px",
      left: "20px",
      right: "20px",
      height: "2px",
      background: "white",
      borderRadius: "1px",
      transform: "scaleX(0)",
      transition: "transform 0.3s ease"
    },
    activeUnderline: {
      transform: "scaleX(1)"
    },
    navRight: {
      display: "flex",
      alignItems: "center",
      gap: "16px"
    },
    authButtons: {
      display: "flex",
      alignItems: "center",
      gap: "12px"
    },
    authButton: {
      padding: "12px 28px",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      textDecoration: "none",
      transition: "all 0.3s ease",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px"
    },
    loginButton: {
      background: "transparent",
      color: "white",
      border: "2px solid rgba(255, 255, 255, 0.3)"
    },
    registerButton: {
      background: "white",
      color: "#4f46e5",
      boxShadow: "0 4px 20px rgba(255, 255, 255, 0.2)"
    },
    userSection: {
      display: "flex",
      alignItems: "center",
      gap: "16px"
    },
    userInfo: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "8px 16px",
      borderRadius: "12px",
      background: "rgba(255, 255, 255, 0.1)",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255, 255, 255, 0.15)",
      cursor: "pointer",
      transition: "all 0.3s ease",
      position: "relative"
    },
    userAvatar: {
      width: "40px",
      height: "40px",
      background: "linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#4f46e5",
      fontWeight: "700",
      fontSize: "16px",
      flexShrink: 0,
      boxShadow: "0 4px 15px rgba(255, 255, 255, 0.2)"
    },
    userName: {
      color: "white",
      fontSize: "15px",
      fontWeight: "600",
      maxWidth: "140px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    },
    userRole: {
      color: "rgba(255, 255, 255, 0.7)",
      fontSize: "12px",
      fontWeight: "400",
      display: "flex",
      alignItems: "center",
      gap: "6px"
    },
    adminIcon: {
      fontSize: "12px"
    },
    userMenu: {
      position: "absolute",
      top: "calc(100% + 10px)",
      right: 0,
      background: "rgba(255, 255, 255, 0.95)",
      backdropFilter: "blur(20px)",
      borderRadius: "12px",
      boxShadow: "0 10px 40px rgba(0, 0, 0, 0.15)",
      border: "1px solid rgba(255, 255, 255, 0.2)",
      minWidth: "220px",
      padding: "8px",
      zIndex: 1000,
      opacity: showUserMenu ? 1 : 0,
      visibility: showUserMenu ? "visible" : "hidden",
      transform: showUserMenu ? "translateY(0)" : "translateY(-10px)",
      transition: "all 0.3s ease"
    },
    menuItem: {
      padding: "12px 16px",
      color: "#374151",
      fontSize: "14px",
      fontWeight: "500",
      textDecoration: "none",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      borderRadius: "8px",
      transition: "all 0.2s ease",
      cursor: "pointer"
    },
    menuDivider: {
      height: "1px",
      background: "rgba(0, 0, 0, 0.08)",
      margin: "4px 0"
    },
    logoutButton: {
      background: "rgba(239, 68, 68, 0.9)",
      color: "white",
      border: "none",
      padding: "12px 24px",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      backdropFilter: "blur(10px)",
      boxShadow: "0 4px 15px rgba(239, 68, 68, 0.2)"
    },
    icon: {
      fontSize: "16px",
      opacity: 0.8
    },
    badge: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "4px 10px",
      background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
      color: "white",
      fontSize: "11px",
      fontWeight: "700",
      borderRadius: "12px",
      letterSpacing: "0.5px",
      textTransform: "uppercase"
    },
    notificationIcon: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "40px",
      height: "40px",
      background: "rgba(255, 255, 255, 0.1)",
      borderRadius: "50%",
      cursor: "pointer",
      transition: "all 0.3s ease"
    },
    notificationDot: {
      position: "absolute",
      top: "8px",
      right: "8px",
      width: "8px",
      height: "8px",
      background: "#10b981",
      borderRadius: "50%",
      boxShadow: "0 0 0 2px rgba(106, 13, 173, 0.95)"
    }
  };

  // Minimal nav icons
  const navIcons = {
    "/dashboard": "📊",
    "/projects": "📁",
    "/tasks": "✓",
    "/posts": "✏️"
  };

  // Nav labels
  const navLabels = {
    "/dashboard": "Dashboard",
    "/projects": "Projects",
    "/tasks": "Tasks",
    "/posts": "Blog"
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <div style={styles.navLeft}>
          <Link 
            to={token ? "/tasks" : "/login"} 
            style={styles.logo}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <span style={styles.logoIcon}>⚡</span>
            TaskBlog
          </Link>

          {token && !onAuthPage && (
            <div style={styles.navLinks}>
              {role === "admin" && (
                <>
                  <div style={{ position: "relative" }}>
                    <Link 
                      to="/dashboard" 
                      style={{
                        ...styles.navLink,
                        ...(isActive("/dashboard") ? styles.activeNavLink : {})
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive("/dashboard")) {
                          e.currentTarget.style.color = "white";
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive("/dashboard")) {
                          e.currentTarget.style.color = "rgba(255, 255, 255, 0.8)";
                          e.currentTarget.style.background = "transparent";
                        }
                      }}
                    >
                      {navIcons["/dashboard"]} {navLabels["/dashboard"]}
                      <div style={{
                        ...styles.navLinkUnderline,
                        ...(isActive("/dashboard") ? styles.activeUnderline : {})
                      }}></div>
                    </Link>
                  </div>
                  <div style={{ position: "relative" }}>
                    <Link 
                      to="/projects" 
                      style={{
                        ...styles.navLink,
                        ...(isActive("/projects") ? styles.activeNavLink : {})
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive("/projects")) {
                          e.currentTarget.style.color = "white";
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive("/projects")) {
                          e.currentTarget.style.color = "rgba(255, 255, 255, 0.8)";
                          e.currentTarget.style.background = "transparent";
                        }
                      }}
                    >
                      {navIcons["/projects"]} {navLabels["/projects"]}
                      <div style={{
                        ...styles.navLinkUnderline,
                        ...(isActive("/projects") ? styles.activeUnderline : {})
                      }}></div>
                    </Link>
                  </div>
                </>
              )}
              <div style={{ position: "relative" }}>
                <Link 
                  to="/tasks" 
                  style={{
                    ...styles.navLink,
                    ...(isActive("/tasks") ? styles.activeNavLink : {})
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive("/tasks")) {
                      e.currentTarget.style.color = "white";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive("/tasks")) {
                      e.currentTarget.style.color = "rgba(255, 255, 255, 0.8)";
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  {navIcons["/tasks"]} {navLabels["/tasks"]}
                  <div style={{
                    ...styles.navLinkUnderline,
                    ...(isActive("/tasks") ? styles.activeUnderline : {})
                  }}></div>
                </Link>
              </div>
              <div style={{ position: "relative" }}>
                <Link 
                  to="/posts" 
                  style={{
                    ...styles.navLink,
                    ...(isActive("/posts") ? styles.activeNavLink : {})
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive("/posts")) {
                      e.currentTarget.style.color = "white";
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive("/posts")) {
                      e.currentTarget.style.color = "rgba(255, 255, 255, 0.8)";
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  {navIcons["/posts"]} {navLabels["/posts"]}
                  <div style={{
                    ...styles.navLinkUnderline,
                    ...(isActive("/posts") ? styles.activeUnderline : {})
                  }}></div>
                </Link>
              </div>
            </div>
          )}
        </div>

        <div style={styles.navRight}>
          {!token && onAuthPage ? (
            <div style={styles.authButtons}>
              <Link 
                to="/login" 
                style={{
                  ...styles.authButton,
                  ...styles.loginButton
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.5)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.3)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <span style={styles.icon}>→</span> Sign In
              </Link>
              <Link 
                to="/register" 
                style={{
                  ...styles.authButton,
                  ...styles.registerButton
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.9)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 6px 25px rgba(255, 255, 255, 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "white";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(255, 255, 255, 0.2)";
                }}
              >
                Get Started
              </Link>
            </div>
          ) : token && !onAuthPage ? (
            <div style={styles.userSection}>
              {/* Notification Icon */}
              <div 
                style={styles.notificationIcon}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0)";
                }}
              >
                
              </div>

              {/* User Profile with Dropdown */}
              <div 
                style={styles.userInfo}
                onMouseEnter={() => setShowUserMenu(true)}
                onMouseLeave={() => setShowUserMenu(false)}
              >
                <div style={styles.userAvatar}>
                  {userName[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={styles.userName}>
                    {userName}
                  </div>
                  <div style={styles.userRole}>
                    {role === "admin" ? (
                      <>
                        <span style={styles.adminIcon}>👑</span> Administrator
                      </>
                    ) : "Member"}
                  </div>
                </div>

                {/* User Dropdown Menu */}
                <div 
                  style={styles.userMenu}
                  onMouseEnter={() => setShowUserMenu(true)}
                  onMouseLeave={() => setShowUserMenu(false)}
                >
                  <div style={{ padding: "12px 16px 8px 16px" }}>
                    <div style={{ color: "#111827", fontSize: "14px", fontWeight: "600", marginBottom: "4px" }}>
                      {userName}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: "12px" }}>
                      {role === "admin" ? "Administrator" : "Member"}
                    </div>
                  </div>
                  
                  <div style={styles.menuDivider}></div>
                  
                  <div style={styles.menuItem}>
                    <span style={styles.icon}>👤</span> My Profile
                  </div>
                  <div style={styles.menuItem}>
                    <span style={styles.icon}>⚙️</span> Settings
                  </div>
                  {role === "admin" && (
                    <div style={styles.menuItem}>
                      <span style={styles.icon}>🛡️</span> Admin Panel
                    </div>
                  )}
                  
                  <div style={styles.menuDivider}></div>
                  
                  <div 
                    style={{...styles.menuItem, color: "#ef4444"}}
                    onClick={logout}
                  >
                    <span style={styles.icon}>🚪</span> Sign Out
                  </div>
                </div>
              </div>

              {/* Admin Badge (if admin) */}
              {role === "admin" && (
                <div style={styles.badge}>
                  PRO
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
          }
          
          nav {
            animation: fadeIn 0.5s ease;
          }
          
          .notification-dot {
            animation: pulse 2s infinite;
          }
          
          @media (max-width: 1024px) {
            .nav-links {
              gap: 2px !important;
            }
            
            .nav-link {
              padding: 10px 16px !important;
              font-size: 13px !important;
            }
          }
          
          @media (max-width: 768px) {
            .container {
              padding: 0 16px !important;
            }
            
            .nav-left {
              gap: 24px !important;
            }
            
            .user-name {
              max-width: 100px !important;
            }
            
            .auth-button {
              padding: 10px 20px !important;
              font-size: 13px !important;
            }
            
            .nav-links {
              display: none !important;
            }
          }
          
          @media (max-width: 640px) {
            .logo {
              padding: 8px 16px !important;
              font-size: 20px !important;
            }
            
            .user-info {
              padding: 6px 12px !important;
            }
            
            .badge {
              display: none !important;
            }
          }
        `}
      </style>
    </nav>
  );
}