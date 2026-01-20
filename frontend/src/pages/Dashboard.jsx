import { useEffect, useState } from "react";
import API from "../api/axios";

export default function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, tasks: 0, posts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [p, t, b] = await Promise.all([
          API.get("/projects"),
          API.get("/tasks"),
          API.get("/posts")
        ]);
        setStats({
          projects: p.data.length,
          tasks: t.data.length,
          posts: b.data.length,
        });
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Dashboard Overview</h1>
          <div className="header-info">
            <p className="dashboard-subtitle">
              Track your projects, tasks, and blog posts in real-time
            </p>
            <div className="live-indicator">
              <div className="live-dot"></div>
              <span className="live-text">Live Data</span>
            </div>
          </div>
        </div>
        <div className="header-decoration">
          <div className="decoration-circle circle-1"></div>
          <div className="decoration-circle circle-2"></div>
          <div className="decoration-circle circle-3"></div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-container">
        <div className="stats-grid">
          {/* Projects Card */}
          <div className="stat-card stat-card-projects">
            <div className="card-background"></div>
            <div className="card-content">
              <div className="card-header">
                <div className="stat-icon">
                  <svg className="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="card-label">
                  <span className="label-text">Projects</span>
                  <span className="label-dot"></span>
                </div>
              </div>
              <div className="card-value">
                {loading ? (
                  <div className="loading-skeleton"></div>
                ) : (
                  <>
                    <span className="value-number">{stats.projects}</span>
                    <span className="value-text">Active Projects</span>
                  </>
                )}
              </div>
              <div className="card-footer">
                <div className="footer-text">Real-time data</div>
                <svg className="footer-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          {/* Tasks Card */}
          <div className="stat-card stat-card-tasks">
            <div className="card-background"></div>
            <div className="card-content">
              <div className="card-header">
                <div className="stat-icon">
                  <svg className="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="card-label">
                  <span className="label-text">Tasks</span>
                  <span className="label-dot"></span>
                </div>
              </div>
              <div className="card-value">
                {loading ? (
                  <div className="loading-skeleton"></div>
                ) : (
                  <>
                    <span className="value-number">{stats.projects}</span>
                    <span className="value-text">Total Tasks</span>
                  </>
                )}
              </div>
              <div className="card-footer">
                <div className="footer-text">Real-time data</div>
                <svg className="footer-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          {/* Blog Posts Card */}
          <div className="stat-card stat-card-posts">
            <div className="card-background"></div>
            <div className="card-content">
              <div className="card-header">
                <div className="stat-icon">
                  <svg className="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                </div>
                <div className="card-label">
                  <span className="label-text">Blog Posts</span>
                  <span className="label-dot"></span>
                </div>
              </div>
              <div className="card-value">
                {loading ? (
                  <div className="loading-skeleton"></div>
                ) : (
                  <>
                    <span className="value-number">{stats.posts}</span>
                    <span className="value-text">Published Posts</span>
                  </>
                )}
              </div>
              <div className="card-footer">
                <div className="footer-text">Real-time data</div>
                <svg className="footer-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Styles */}
      <style jsx>{`
        .dashboard {
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f4f8 0%, #e6ebf5 100%);
          padding: 2rem 1rem;
          position: relative;
          overflow: hidden;
        }
        
        .dashboard::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.3), transparent);
        }
        
        @media (min-width: 768px) {
          .dashboard {
            padding: 3rem 2rem;
          }
        }
        
        .dashboard-header {
          max-width: 1200px;
          margin: 0 auto 3rem;
          position: relative;
        }
        
        .header-content {
          position: relative;
          z-index: 2;
        }
        
        .dashboard-title {
          font-size: 2.75rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 1rem;
          line-height: 1.2;
          letter-spacing: -0.5px;
          background: linear-gradient(90deg, #4f46e5, #7c3aed);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 4px 12px rgba(79, 70, 229, 0.1);
        }
        
        @media (min-width: 768px) {
          .dashboard-title {
            font-size: 3.5rem;
          }
        }
        
        .header-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .dashboard-subtitle {
          color: #475569;
          font-size: 1.125rem;
          max-width: 600px;
          line-height: 1.6;
          font-weight: 400;
          letter-spacing: 0.3px;
        }
        
        .live-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(52, 211, 153, 0.1));
          border-radius: 2rem;
          border: 1px solid rgba(16, 185, 129, 0.3);
          backdrop-filter: blur(10px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.1);
        }
        
        .live-dot {
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          position: relative;
        }
        
        .live-dot::after {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          background: #10b981;
          opacity: 0.4;
          animation: pulse 2s ease-in-out infinite;
        }
        
        .live-text {
          color: #047857;
          font-size: 0.875rem;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        
        .header-decoration {
          position: absolute;
          top: -50%;
          left: 50%;
          transform: translateX(-50%);
          width: 100%;
          height: 200%;
          pointer-events: none;
          z-index: 1;
          opacity: 0.4;
        }
        
        .decoration-circle {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.4;
        }
        
        .circle-1 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #6366f1, #a78bfa);
          top: 10%;
          left: 10%;
          animation: float 8s ease-in-out infinite;
        }
        
        .circle-2 {
          width: 200px;
          height: 200px;
          background: linear-gradient(135deg, #10b981, #34d399);
          top: 50%;
          right: 15%;
          animation: float 6s ease-in-out infinite reverse;
        }
        
        .circle-3 {
          width: 150px;
          height: 150px;
          background: linear-gradient(135deg, #f43f5e, #fb7185);
          bottom: 20%;
          left: 20%;
          animation: float 10s ease-in-out infinite;
        }
        
        .stats-container {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 2;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
        }
        
        @media (min-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
          }
        }
        
        .stat-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.8));
          border-radius: 1.5rem;
          padding: 2rem;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(203, 213, 224, 0.5);
          box-shadow: 
            0 4px 6px -1px rgba(0, 0, 0, 0.08),
            0 2px 4px -1px rgba(0, 0, 0, 0.04),
            inset 0 1px 0 rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(10px);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .stat-card:hover {
          transform: translateY(-6px);
          border-color: rgba(148, 163, 184, 0.3);
          box-shadow: 
            0 20px 40px rgba(0, 0, 0, 0.12),
            0 0 0 1px rgba(99, 102, 241, 0.15),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
        }
        
        .card-background {
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.4s ease;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.2));
        }
        
        .stat-card:hover .card-background {
          opacity: 1;
        }
        
        .stat-card-projects {
          border-left: 4px solid #6366f1;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85));
        }
        
        .stat-card-tasks {
          border-left: 4px solid #10b981;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85));
        }
        
        .stat-card-posts {
          border-left: 4px solid #f43f5e;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85));
        }
        
        .card-content {
          position: relative;
          z-index: 2;
        }
        
        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2rem;
        }
        
        .stat-icon {
          width: 3.5rem;
          height: 3.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 1rem;
          background: rgba(255, 255, 255, 0.9);
          box-shadow: 
            0 4px 12px rgba(0, 0, 0, 0.06),
            0 1px 2px rgba(0, 0, 0, 0.04);
          border: 1px solid rgba(226, 232, 240, 0.8);
          backdrop-filter: blur(10px);
        }
        
        .icon {
          width: 1.75rem;
          height: 1.75rem;
        }
        
        .stat-card-projects .icon {
          color: #6366f1;
          filter: drop-shadow(0 2px 8px rgba(99, 102, 241, 0.2));
        }
        
        .stat-card-tasks .icon {
          color: #10b981;
          filter: drop-shadow(0 2px 8px rgba(16, 185, 129, 0.2));
        }
        
        .stat-card-posts .icon {
          color: #f43f5e;
          filter: drop-shadow(0 2px 8px rgba(244, 63, 94, 0.2));
        }
        
        .card-label {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .label-text {
          color: #334155;
          font-size: 0.875rem;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        
        .label-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        
        .stat-card-projects .label-dot {
          background: #6366f1;
          box-shadow: 0 0 8px rgba(99, 102, 241, 0.5);
        }
        
        .stat-card-tasks .label-dot {
          background: #10b981;
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
        }
        
        .stat-card-posts .label-dot {
          background: #f43f5e;
          box-shadow: 0 0 8px rgba(244, 63, 94, 0.5);
        }
        
        .card-value {
          margin-bottom: 2rem;
        }
        
        .value-number {
          font-size: 3.5rem;
          font-weight: 800;
          color: #1e293b;
          line-height: 1;
          display: block;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        @media (min-width: 768px) {
          .value-number {
            font-size: 4rem;
          }
        }
        
        .value-text {
          display: block;
          color: #475569;
          font-size: 0.875rem;
          font-weight: 500;
          margin-top: 0.5rem;
          letter-spacing: 0.5px;
        }
        
        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(226, 232, 240, 0.8);
        }
        
        .footer-text {
          color: #64748b;
          font-size: 0.75rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .footer-text::before {
          content: '';
          width: 6px;
          height: 6px;
          background: #10b981;
          border-radius: 50%;
          display: inline-block;
          animation: pulse 2s ease-in-out infinite;
        }
        
        .footer-icon {
          width: 1.25rem;
          height: 1.25rem;
          color: #94a3b8;
          transition: all 0.3s ease;
        }
        
        .stat-card:hover .footer-icon {
          transform: translateX(4px);
        }
        
        .stat-card-projects:hover .footer-icon {
          color: #6366f1;
        }
        
        .stat-card-tasks:hover .footer-icon {
          color: #10b981;
        }
        
        .stat-card-posts:hover .footer-icon {
          color: #f43f5e;
        }
        
        .loading-skeleton {
          height: 4rem;
          width: 100%;
          background: linear-gradient(90deg, 
            rgba(241, 245, 249, 0.8) 25%, 
            rgba(226, 232, 240, 0.9) 50%, 
            rgba(241, 245, 249, 0.8) 75%);
          background-size: 200% 100%;
          border-radius: 0.75rem;
          animation: shimmer 1.5s infinite;
        }
        
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-15px) rotate(180deg);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.6;
          }
          50% {
            transform: scale(1.3);
            opacity: 0.3;
          }
        }
      `}</style>
    </div>
  );
}