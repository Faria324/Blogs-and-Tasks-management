import { useEffect, useState } from "react";
import API from "../api/axios";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch tasks and projects in parallel
        const [tasksRes, projectsRes] = await Promise.all([
          API.get("/tasks"),
          API.get("/projects")
        ]);

        // Process tasks
        let fetchedTasks = [];
        if (Array.isArray(tasksRes.data.tasks)) {
          fetchedTasks = tasksRes.data.tasks;
        } else if (Array.isArray(tasksRes.data)) {
          fetchedTasks = tasksRes.data;
        }

        // Process projects
        let fetchedProjects = [];
        if (Array.isArray(projectsRes.data)) {
          fetchedProjects = projectsRes.data;
        }

        // Create ONE task per project (not per member)
        const projectTasks = fetchedProjects.map(project => {
          // Determine task status based on project progress
          const taskStatus = getTaskStatusFromProjectProgress(project.progress);
          
          // Get all assigned members' names
          const assignedMembers = project.members || [];
          const assignedNames = assignedMembers.length > 0 
            ? assignedMembers.map(m => m.name).join(", ")
            : "Unassigned";

          // Create ONE task for the project with all assigned members
          return {
            _id: `project-task-${project._id}`,
            title: project.title,
            description: project.description || "No description",
            status: taskStatus,
            assignedTo: assignedMembers.length > 0 ? assignedMembers[0] : { name: "Unassigned" }, // Keep for compatibility
            assignedMembers: assignedMembers, // Store all assigned members
            assignedNames: assignedNames, // Store concatenated names
            dueDate: project.dueDate,
            project: {
              _id: project._id,
              title: project.title,
              progress: project.progress || "No Progress"
            },
            createdAt: project.createdAt,
            isProjectTask: true
          };
        });

        // Combine both task sources
        const allTasks = [...fetchedTasks, ...projectTasks];
        
        // Remove duplicates
        const uniqueTasks = Array.from(new Map(allTasks.map(task => [task._id, task])).values());
        
        setTasks(uniqueTasks);
        setProjects(fetchedProjects);

      } catch (err) {
        console.error("Fetch error:", err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Helper function to determine task status from project progress
  const getTaskStatusFromProjectProgress = (progress) => {
    switch (progress) {
      case "No Progress":
        return "Pending";
      case "In Progress":
        return "In Progress";
      case "Completed":
        return "Completed";
      default:
        return "Pending";
    }
  };

  // Filter tasks based on status
  const filteredTasks = tasks.filter(task => {
    if (filter === "all") return true;
    if (filter === "pending") return task.status === "Pending";
    if (filter === "in-progress") return task.status === "In Progress";
    if (filter === "completed") return task.status === "Completed";
    return true;
  });

  // Get task count breakdown for the filter cards
  const taskCounts = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === "Pending").length,
    inProgress: tasks.filter(t => t.status === "In Progress").length,
    completed: tasks.filter(t => t.status === "Completed").length
  };

  // Function to get color based on task status
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "#f59e0b";
      case "in progress":
        return "#3b82f6";
      case "completed":
        return "#10b981";
      default:
        return "#9ca3af";
    }
  };

  // Function to get background color for status
  const getStatusBgColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "rgba(245, 158, 11, 0.1)";
      case "in progress":
        return "rgba(59, 130, 246, 0.1)";
      case "completed":
        return "rgba(16, 185, 129, 0.1)";
      default:
        return "rgba(156, 163, 175, 0.1)";
    }
  };

  // Function to get color based on project progress
  const getProgressColor = (progress) => {
    switch (progress) {
      case "No Progress":
        return "#ef4444";
      case "In Progress":
        return "#f59e0b";
      case "Completed":
        return "#10b981";
      default:
        return "#9ca3af";
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "No due date";
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else if (date < today) {
      return `${date.toLocaleDateString()} (Overdue)`;
    }
    return date.toLocaleDateString();
  };

  // Check if date is overdue
  const isOverdue = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  // Get assigned names - Shows all assigned members together
  const getAssignedNames = (task) => {
    // For project tasks, show all assigned member names
    if (task.assignedNames) {
      return task.assignedNames;
    }
    // For regular tasks with assignedMembers array
    if (task.assignedMembers && Array.isArray(task.assignedMembers)) {
      const names = task.assignedMembers.map(m => m.name).filter(name => name).join(", ");
      return names || "Unassigned";
    }
    // For regular tasks with single assignedTo
    if (task.assignedTo?.name) {
      return task.assignedTo.name;
    }
    return "Unassigned";
  };

  // Get assigned count
  const getAssignedCount = (task) => {
    if (task.assignedMembers && Array.isArray(task.assignedMembers)) {
      return task.assignedMembers.length;
    }
    return task.assignedTo?.name ? 1 : 0;
  };

  if (loading) return (
    <div className="tasks-container">
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading tasks and projects...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="tasks-container">
      <div className="error-state">
        <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3>{error}</h3>
        <p>Please try again later</p>
      </div>
    </div>
  );

  return (
    <div className="tasks-container">
      {/* Header - Simplified */}
      <div className="tasks-header">
        <div className="header-left">
          <h1>Task Management</h1>
          <p className="subtitle">All tasks from projects and standalone tasks</p>
        </div>
      </div>

      {/* Status Filter Cards - Only status cards */}
      <div className="status-summary">
        <div 
          className={`summary-card ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          <div className="summary-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="summary-content">
            <div className="summary-count">{taskCounts.total}</div>
            <div className="summary-label">All Tasks</div>
          </div>
        </div>

        <div 
          className={`summary-card ${filter === "pending" ? "active" : ""}`}
          onClick={() => setFilter("pending")}
        >
          <div className="summary-icon" style={{ color: getStatusColor("Pending") }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="summary-content">
            <div className="summary-count" style={{ color: getStatusColor("Pending") }}>
              {taskCounts.pending}
            </div>
            <div className="summary-label">Pending</div>
          </div>
        </div>

        <div 
          className={`summary-card ${filter === "in-progress" ? "active" : ""}`}
          onClick={() => setFilter("in-progress")}
        >
          <div className="summary-icon" style={{ color: getStatusColor("In Progress") }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="summary-content">
            <div className="summary-count" style={{ color: getStatusColor("In Progress") }}>
              {taskCounts.inProgress}
            </div>
            <div className="summary-label">In Progress</div>
          </div>
        </div>

        <div 
          className={`summary-card ${filter === "completed" ? "active" : ""}`}
          onClick={() => setFilter("completed")}
        >
          <div className="summary-icon" style={{ color: getStatusColor("Completed") }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="summary-content">
            <div className="summary-count" style={{ color: getStatusColor("Completed") }}>
              {taskCounts.completed}
            </div>
            <div className="summary-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Filter Status */}
      <div className="filter-status">
        <span className="filter-label">
          Showing: <strong>{filter === "all" ? "All Tasks" : 
                    filter === "pending" ? "Pending Tasks" :
                    filter === "in-progress" ? "In Progress Tasks" : "Completed Tasks"}</strong>
        </span>
        <span className="task-count">{filteredTasks.length} tasks</span>
      </div>

      {/* Tasks Grid */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-container">
            {filter === "pending" && (
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {filter === "in-progress" && (
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            )}
            {filter === "completed" && (
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {filter === "all" && (
              <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            )}
          </div>
          <h3>No {filter === "all" ? "" : filter === "pending" ? "pending" : 
                filter === "in-progress" ? "in progress" : "completed"} tasks found</h3>
          <p>{filter === "all" ? "Create some projects or tasks to get started" : 
              "All tasks in this category are completed"}</p>
        </div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task, index) => (
            <div key={task._id} className="task-card">
              {/* Task Header */}
              <div className="task-header">
                <div className="task-title-section">
                  <h3>{task.title}</h3>
                  <div className="task-badges">
                    <span 
                      className="task-status"
                      style={{
                        backgroundColor: getStatusBgColor(task.status),
                        color: getStatusColor(task.status),
                        border: `1px solid ${getStatusColor(task.status)}30`
                      }}
                    >
                      {task.status}
                    </span>
                    {task.isProjectTask && (
                      <span className="project-badge">
                        <svg className="project-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Project Task
                      </span>
                    )}
                  </div>
                </div>
                {getAssignedCount(task) > 1 && (
                  <span className="member-count">
                    <svg className="member-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0h-6" />
                    </svg>
                    {getAssignedCount(task)} members
                  </span>
                )}
              </div>

              {/* Task Description */}
              <p className="task-description">{task.description || "No description provided"}</p>

              {/* Task Details - Shows all assigned members together */}
              <div className="task-details">
                <div className="detail-item">
                  <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>
                    <strong>Assigned to:</strong> {getAssignedNames(task)}
                  </span>
                </div>

                <div className="detail-item">
                  <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className={isOverdue(task.dueDate) ? "overdue" : ""}>
                    <strong>Due:</strong> {formatDate(task.dueDate)}
                  </span>
                </div>

                {task.project && (
                  <div className="detail-item">
                    <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span>
                      <strong>Project:</strong> {task.project.title || "N/A"}
                    </span>
                  </div>
                )}
              </div>

              {/* Progress Indicator */}
              {task.project && (
                <div className="progress-section">
                  <div className="progress-label">
                    <span>Project Progress</span>
                    <span className="progress-text">{task.project?.progress || "N/A"}</span>
                  </div>
                  <div className="progress-track">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: task.project?.progress === "No Progress" ? "33%" : 
                               task.project?.progress === "In Progress" ? "66%" : 
                               task.project?.progress === "Completed" ? "100%" : "0%",
                        backgroundColor: getProgressColor(task.project?.progress)
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .tasks-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        /* Header Styles - Simplified */
        .tasks-header {
          margin-bottom: 2rem;
        }

        .tasks-header h1 {
          font-size: 2.25rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 0.5rem;
          background: linear-gradient(90deg, #3b82f6, #6366f1);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .subtitle {
          color: #64748b;
          font-size: 1rem;
          max-width: 400px;
          line-height: 1.5;
        }

        /* Status Summary - Filter Cards */
        .status-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .summary-card {
          background: white;
          border-radius: 16px;
          padding: 1.25rem;
          border: 2px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .summary-card:hover {
          transform: translateY(-2px);
          border-color: #c7d2fe;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
        }

        .summary-card.active {
          border-color: #3b82f6;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(99, 102, 241, 0.05));
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.15);
        }

        .summary-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: rgba(59, 130, 246, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3b82f6;
          flex-shrink: 0;
        }

        .summary-card.active .summary-icon {
          background: rgba(59, 130, 246, 0.2);
        }

        .summary-icon svg {
          width: 24px;
          height: 24px;
        }

        .summary-content {
          flex: 1;
        }

        .summary-count {
          font-size: 1.75rem;
          font-weight: 800;
          color: #1e293b;
          line-height: 1;
          margin-bottom: 0.25rem;
        }

        .summary-label {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }

        /* Filter Status */
        .filter-status {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding: 1rem 1.5rem;
          background: rgba(59, 130, 246, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .filter-label {
          font-size: 0.9375rem;
          color: #475569;
        }

        .filter-label strong {
          color: #1e293b;
          font-weight: 700;
        }

        .task-count {
          font-size: 0.9375rem;
          font-weight: 600;
          color: #3b82f6;
          background: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
        }

        /* Tasks Grid */
        .tasks-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        /* Task Card */
        .task-card {
          background: white;
          border-radius: 18px;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .task-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
          border-color: #c7d2fe;
        }

        .task-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          background: linear-gradient(to bottom, #3b82f6, #6366f1);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .task-card:hover::before {
          opacity: 1;
        }

        /* Task Header */
        .task-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
          gap: 1rem;
        }

        .task-title-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .task-card h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1e293b;
          margin: 0;
          line-height: 1.4;
        }

        .task-badges {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .task-status {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.025em;
          width: fit-content;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }

        .project-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.25rem 0.75rem;
          background: rgba(139, 92, 246, 0.1);
          color: #8b5cf6;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          border: 1px solid rgba(139, 92, 246, 0.2);
        }

        .project-icon {
          width: 0.75rem;
          height: 0.75rem;
        }

        .member-count {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: #8b5cf6;
          padding: 0.25rem 0.5rem;
          background: rgba(139, 92, 246, 0.1);
          border-radius: 8px;
          border: 1px solid rgba(139, 92, 246, 0.2);
        }

        .member-icon {
          width: 0.875rem;
          height: 0.875rem;
        }

        /* Task Description */
        .task-description {
          color: #475569;
          font-size: 0.875rem;
          line-height: 1.6;
          margin-bottom: 1.25rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        /* Task Details */
        .task-details {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          color: #64748b;
        }

        .detail-icon {
          width: 0.875rem;
          height: 0.875rem;
          color: #94a3b8;
          flex-shrink: 0;
          opacity: 0.7;
        }

        .detail-item strong {
          color: #475569;
          margin-right: 0.25rem;
        }

        .overdue {
          color: #ef4444;
          font-weight: 600;
        }

        /* Progress Section */
        .progress-section {
          margin-top: 1.25rem;
          padding-top: 1.25rem;
          border-top: 1px solid #f1f5f9;
        }

        .progress-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
          font-size: 0.8125rem;
          color: #475569;
          font-weight: 500;
        }

        .progress-text {
          color: #1e293b;
          font-weight: 600;
        }

        .progress-track {
          height: 6px;
          background: #e2e8f0;
          border-radius: 3px;
          overflow: hidden;
          position: relative;
        }

        .progress-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.6s ease, background-color 0.3s ease;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }

        /* Loading State */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          gap: 1rem;
        }

        .loading-spinner {
          width: 3rem;
          height: 3rem;
          border: 3px solid rgba(59, 130, 246, 0.1);
          border-radius: 50%;
          border-top-color: #3b82f6;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Error State */
        .error-state {
          text-align: center;
          padding: 4rem 2rem;
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          border-radius: 20px;
          border: 2px dashed #e2e8f0;
        }

        .error-icon {
          width: 4rem;
          height: 4rem;
          color: #ef4444;
          margin-bottom: 1rem;
          opacity: 0.7;
        }

        .error-state h3 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #dc2626;
          margin-bottom: 0.5rem;
        }

        .error-state p {
          color: #6b7280;
          font-size: 0.875rem;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 3rem 2rem;
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          border-radius: 20px;
          border: 2px dashed #e2e8f0;
          margin-top: 2rem;
        }

        .empty-icon-container {
          margin-bottom: 1rem;
        }

        .empty-icon {
          width: 4rem;
          height: 4rem;
          color: #94a3b8;
          opacity: 0.6;
        }

        .empty-state h3 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          color: #6b7280;
          font-size: 0.875rem;
          max-width: 300px;
          margin: 0 auto;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .tasks-container {
            padding: 1rem;
          }

          .status-summary {
            grid-template-columns: 1fr;
          }

          .tasks-grid {
            grid-template-columns: 1fr;
          }

          .task-header {
            flex-direction: column;
            gap: 0.75rem;
          }

          .member-count {
            align-self: flex-start;
          }
        }

        @media (max-width: 480px) {
          .tasks-header h1 {
            font-size: 1.75rem;
          }

          .task-card {
            padding: 1.25rem;
          }
        }

        /* Animation for cards */
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .task-card {
          animation: slideIn 0.3s ease-out;
          animation-fill-mode: both;
        }

        .task-card:nth-child(1) { animation-delay: 0.1s; }
        .task-card:nth-child(2) { animation-delay: 0.2s; }
        .task-card:nth-child(3) { animation-delay: 0.3s; }
        .task-card:nth-child(4) { animation-delay: 0.4s; }
        .task-card:nth-child(5) { animation-delay: 0.5s; }
        .task-card:nth-child(n+6) { animation-delay: 0.6s; }
      `}</style>
    </div>
  );
}