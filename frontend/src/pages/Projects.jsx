import { useEffect, useState } from "react";
import API from "../api/axios";
import "./Projects.css";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [progressStatus, setProgressStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  const token = localStorage.getItem("token");

  /* ========================
     FETCH PROJECTS
  ======================== */
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await API.get("/projects");
      setProjects(res.data);

      const initialStatus = {};
      res.data.forEach((p) => {
        initialStatus[p._id] = p.progress ?? "No Progress";
      });
      setProgressStatus(initialStatus);
    } catch (err) {
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ========================
     FETCH USERS
  ======================== */
  const fetchUsers = async () => {
    try {
      const res = await API.get("/auth/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  /* ========================
     CREATE PROJECT
  ======================== */
  const createProject = async () => {
    if (!title || !description || !dueDate) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setCreating(true);
      const res = await API.post("/projects", {
        title,
        description,
        dueDate,
        members: assignedUsers,
      });

      setProjects([...projects, res.data]);
      
      // Reset form
      setTitle("");
      setDescription("");
      setDueDate("");
      setAssignedUsers([]);
      setFormVisible(false);
      
      // Show success toast
      showToast("Project created successfully!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to create project", "error");
    } finally {
      setCreating(false);
    }
  };

  /* ========================
     DELETE PROJECT
  ======================== */
  const deleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
    try {
      await API.delete(`/projects/${id}`);
      setProjects(projects.filter((p) => p._id !== id));
      showToast("Project deleted successfully", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to delete project", "error");
    }
  };

  /* ========================
     UPDATE PROGRESS
  ======================== */
  const updateProgress = async (id, status) => {
    try {
      await API.put(`/projects/${id}/progress`, { progress: status });
      setProgressStatus({ ...progressStatus, [id]: status });
      showToast("Progress updated successfully", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to update progress", "error");
    }
  };

  /* ========================
     TOAST NOTIFICATION
  ======================== */
  const showToast = (message, type = "info") => {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      z-index: 9999;
      animation: slideIn 0.3s ease-out;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    if (type === "success") {
      toast.style.background = "linear-gradient(135deg, #10b981, #059669)";
    } else if (type === "error") {
      toast.style.background = "linear-gradient(135deg, #ef4444, #dc2626)";
    } else {
      toast.style.background = "linear-gradient(135deg, #3b82f6, #1d4ed8)";
    }

    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = "slideOut 0.3s ease-out forwards";
      setTimeout(() => {
        if (toast.parentNode) {
          document.body.removeChild(toast);
        }
      }, 300);
    }, 3000);
  };

  /* ========================
     STATUS COLORS
  ======================== */
  const getStatusColor = (status) => {
    switch(status) {
      case "No Progress": return "#ef4444";
      case "In Progress": return "#f59e0b";
      case "Completed": return "#10b981";
      default: return "#9ca3af";
    }
  };

  const getStatusBgColor = (status) => {
    switch(status) {
      case "No Progress": return "rgba(239, 68, 68, 0.1)";
      case "In Progress": return "rgba(245, 158, 11, 0.1)";
      case "Completed": return "rgba(16, 185, 129, 0.1)";
      default: return "rgba(156, 163, 175, 0.1)";
    }
  };

  return (
    <div className="projects-container">
      {/* Toast styles */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `}</style>

      {/* Header */}
      <div className="projects-header">
        <h1>Projects Management</h1>
        <p className="header-subtitle">Create and manage projects with your team</p>
      </div>

      {/* Create Project Toggle Button */}
      <div className="section-header">
        <div className="header-left">
          <h2>All Projects</h2>
          <p className="section-subtitle">Manage your ongoing and completed projects</p>
        </div>
        <div className="header-right">
          <span className="project-count">{projects.length} Projects</span>
          <button
            onClick={() => setFormVisible(!formVisible)}
            className="btn btn-primary"
            style={{ marginLeft: '0.75rem', padding: '0.5rem 1rem' }}
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {formVisible ? "Hide Form" : "New Project"}
          </button>
        </div>
      </div>

      {/* Create Project Form - Collapsible */}
      {formVisible && (
        <div className="form-section">
          <div className="form-grid">
            {/* Project Title */}
            <div className="form-group">
              <label className="form-label required">Project Title</label>
              <div className="input-with-icon">
                <svg className="form-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter project title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            {/* Due Date */}
            <div className="form-group">
              <label className="form-label required">Due Date</label>
              <div className="input-with-icon">
                <svg className="form-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <input
                  type="date"
                  className="form-control form-date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            {/* Project Description */}
            <div className="form-group full-width">
              <label className="form-label required">Description</label>
              <div className="input-with-icon">
                <svg className="form-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
                <textarea
                  className="form-control form-textarea"
                  placeholder="Describe your project goals, requirements, and objectives"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                />
              </div>
              <div className={`char-counter ${description.length > 450 ? 'warning' : ''} ${description.length > 490 ? 'danger' : ''}`}>
                {description.length}/500 characters
              </div>
            </div>

            {/* Team Members Selection */}
            <div className="form-group full-width">
              <label className="form-label">Team Members</label>
              <div className="input-with-icon">
                <svg className="form-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0h-6" />
                </svg>
                <select
                  multiple
                  className="form-control form-select"
                  value={assignedUsers}
                  onChange={(e) =>
                    setAssignedUsers(
                      Array.from(e.target.selectedOptions, (o) => o.value)
                    )
                  }
                >
                  <option value="" disabled>Select team members (Hold Ctrl/Cmd to select multiple)</option>
                  {allUsers.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-help">
                {assignedUsers.length} member{assignedUsers.length !== 1 ? 's' : ''} selected
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              onClick={createProject}
              disabled={creating || !title || !description || !dueDate}
              className="btn btn-primary"
            >
              {creating ? (
                <>
                  <span className="loading-spinner"></span>
                  Creating...
                </>
              ) : (
                <>
                  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Create Project
                </>
              )}
            </button>
            <button
              onClick={() => {
                setTitle("");
                setDescription("");
                setDueDate("");
                setAssignedUsers([]);
              }}
              className="btn btn-secondary"
            >
              Clear Form
            </button>
            <button
              onClick={() => setFormVisible(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Projects List */}
      {loading ? (
        <div className="loading-projects">
          <div className="project-card-skeleton"></div>
          <div className="project-card-skeleton"></div>
          <div className="project-card-skeleton"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((p) => {
            const status = progressStatus[p._id] || "No Progress";
            const isCreator = p.createdBy && 
              p.createdBy._id === JSON.parse(atob(token.split(".")[1])).id;

            return (
              <div key={p._id} className="project-card">
                <div className="project-card-header">
                  <div className="project-title-section">
                    <h3>{p.title}</h3>
                    <span 
                      className="project-status" 
                      style={{ 
                        backgroundColor: getStatusBgColor(status),
                        color: getStatusColor(status),
                        border: `1px solid ${getStatusColor(status)}40`
                      }}
                    >
                      {status}
                    </span>
                  </div>
                  {isCreator && (
                    <button
                      onClick={() => deleteProject(p._id)}
                      className="delete-btn"
                      title="Delete project"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 011.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>

                <p className="project-description">{p.description}</p>

                <div className="project-details">
                  <div className="detail-item">
                    <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                      <strong>Due:</strong> {p.dueDate ? new Date(p.dueDate).toLocaleDateString() : "Not set"}
                    </span>
                  </div>

                  <div className="detail-item">
                    <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>
                      <strong>Members:</strong>{" "}
                      {p.members?.length
                        ? p.members.map((m) => m.name).join(", ")
                        : "None"}
                    </span>
                  </div>

                  <div className="detail-item">
                    <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>
                      <strong>Created by:</strong> {p.createdBy?.name || "Unknown"}
                    </span>
                  </div>
                </div>

                <div className="project-progress-section">
                  <label className="progress-label">Progress Status</label>
                  <div className="progress-controls">
                    <select
                      value={status}
                      onChange={(e) => updateProgress(p._id, e.target.value)}
                      className="progress-select"
                    >
                      <option value="No Progress">No Progress</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar" 
                        style={{ 
                          width: status === "No Progress" ? "33%" : 
                                 status === "In Progress" ? "66%" : "100%",
                          backgroundColor: getStatusColor(status)
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}