import React, { useEffect, useState } from "react";

// Mock API
const createAPI = () => {
  const API = {
    get: async (url) => {
      if (url === '/posts') {
        const mockPosts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
        return { data: mockPosts };
      }
      return { data: [] };
    },
    
    post: async (url, data) => {
      if (url === '/posts') {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{"name": "User", "_id": "user123", "role": "user"}');
        
        const newPost = {
          _id: Date.now().toString(),
          title: data.title,
          content: data.content,
          imageUrl: data.imageUrl || null,
          author: {
            _id: userInfo._id,
            name: userInfo.name,
            role: userInfo.role
          },
          likes: [],
          comments: [],
          createdAt: new Date().toISOString(),
          likedByUser: false
        };
        
        const existingPosts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
        const updatedPosts = [newPost, ...existingPosts];
        localStorage.setItem('blogPosts', JSON.stringify(updatedPosts));
        
        return { data: newPost };
      }
      
      if (url.includes('/comments')) {
        const postId = url.split('/')[2];
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{"name": "User"}');
        
        const newComment = {
          _id: Date.now().toString(),
          content: data.content,
          author: {
            name: userInfo.name,
            _id: userInfo._id
          },
          createdAt: new Date().toISOString()
        };
        
        const existingPosts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
        const updatedPosts = existingPosts.map(post => {
          if (post._id === postId) {
            return {
              ...post,
              comments: [...(post.comments || []), newComment]
            };
          }
          return post;
        });
        
        localStorage.setItem('blogPosts', JSON.stringify(updatedPosts));
        return { data: newComment };
      }
      
      return { data: {} };
    },
    
    put: async (url) => {
      if (url.includes('/like')) {
        const postId = url.split('/')[2];
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{"_id": "user123"}');
        const userId = userInfo._id;
        
        const existingPosts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
        const updatedPosts = existingPosts.map(post => {
          if (post._id === postId) {
            const isLiked = post.likes?.includes(userId);
            const updatedLikes = isLiked 
              ? post.likes.filter(id => id !== userId)
              : [...(post.likes || []), userId];
            
            return {
              ...post,
              likes: updatedLikes,
              likedByUser: !isLiked
            };
          }
          return post;
        });
        
        localStorage.setItem('blogPosts', JSON.stringify(updatedPosts));
        
        return { 
          data: { 
            likedByUser: !existingPosts.find(p => p._id === postId)?.likes?.includes(userId)
          } 
        };
      }
      
      return { data: {} };
    },
    
    delete: async (url) => {
      const postId = url.split('/')[2];
      const existingPosts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
      const updatedPosts = existingPosts.filter(post => post._id !== postId);
      localStorage.setItem('blogPosts', JSON.stringify(updatedPosts));
      return { data: {} };
    }
  };
  
  return API;
};

export default function Posts() {
  // Get user info from localStorage
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{"name": "Guest", "_id": "", "role": "user"}');
  const role = userInfo.role || "user";
  const userId = userInfo._id;
  const userName = userInfo.name || "Guest";

  // State management
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [expandedComments, setExpandedComments] = useState({});
  const [API] = useState(() => createAPI());

  // Load all posts
  const loadPosts = async () => {
    try {
      setLoading(true);
      const res = await API.get("/posts");
      setPosts(res.data || []);
    } catch (err) {
      console.error("Posts error:", err);
      setError("Failed to load blog posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }
      if (!file.type.match('image.*')) {
        alert("Please select an image file (JPEG, PNG, GIF, etc.)");
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Create a new post with image
  const createPost = async () => {
    if (!title.trim()) {
      alert("Title is required");
      return;
    }
    
    if (!content.trim()) {
      alert("Content is required");
      return;
    }

    setUploading(true);
    try {
      let imageUrl = imagePreview;
      
      const postData = { 
        title: title.trim(), 
        content: content.trim(),
        imageUrl 
      };

      const res = await API.post("/posts", postData);
      setPosts([res.data, ...posts]);
      setTitle("");
      setContent("");
      setImage(null);
      setImagePreview(null);
      
      alert("Post created successfully!");
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to create post");
    } finally {
      setUploading(false);
    }
  };

  // Add comment to a specific post
  const addComment = async (postId) => {
    const text = comments[postId]?.trim();
    if (!text) {
      alert("Please enter a comment");
      return;
    }

    try {
      await API.post(`/posts/${postId}/comments`, { content: text });
      
      setPosts(
        posts.map((p) => {
          if (p._id === postId) {
            const newComment = {
              _id: Date.now().toString(),
              content: text,
              author: { 
                name: userName,
                _id: userId
              },
              createdAt: new Date().toISOString()
            };
            return { 
              ...p, 
              comments: [...(p.comments || []), newComment] 
            };
          }
          return p;
        })
      );
      setComments({ ...comments, [postId]: "" });
    } catch (err) {
      console.error(err);
      alert("Failed to add comment");
    }
  };

  // Delete a post
  const deletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await API.delete(`/posts/${id}`);
      setPosts(posts.filter((p) => p._id !== id));
      alert("Post deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to delete post");
    }
  };

  // Like / unlike a post
  const likePost = async (postId) => {
    try {
      const res = await API.put(`/posts/${postId}/like`);
      const updatedPosts = posts.map((p) => {
        if (p._id === postId) {
          const isLiked = res.data.likedByUser;
          return { 
            ...p, 
            likedByUser: isLiked,
            likes: isLiked 
              ? [...(p.likes || []), userId]
              : (p.likes || []).filter(id => id !== userId)
          };
        }
        return p;
      });
      setPosts(updatedPosts);
    } catch (err) {
      console.error("Like error:", err);
      alert("Failed to like post");
    }
  };

  // Toggle comment expansion
  const toggleComments = (postId) => {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  // Filter posts by user or all
  const filteredPosts = posts.filter(post => {
    if (activeTab === "my") {
      return post.author?._id === userId;
    }
    return true;
  });

  // Clear form
  const clearForm = () => {
    setTitle("");
    setContent("");
    setImage(null);
    setImagePreview(null);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  // Modern full-width styles
  const styles = {
    container: {
      display: "flex",
      minHeight: "100vh",
      backgroundColor: "#f8fafc",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif"
    },
    sidebar: {
      width: "280px",
      backgroundColor: "white",
      borderRight: "1px solid #e5e7eb",
      padding: "30px 20px",
      display: "flex",
      flexDirection: "column",
      boxShadow: "0 0 40px rgba(0, 0, 0, 0.03)"
    },
    mainContent: {
      flex: 1,
      padding: "30px 40px",
      maxWidth: "1200px",
      margin: "0 auto",
      width: "100%"
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "40px",
      paddingBottom: "25px",
      borderBottom: "1px solid #e5e7eb"
    },
    userSection: {
      display: "flex",
      alignItems: "center",
      gap: "15px"
    },
    userAvatar: {
      width: "56px",
      height: "56px",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      fontWeight: "bold",
      fontSize: "20px",
      boxShadow: "0 4px 20px rgba(99, 102, 241, 0.3)"
    },
    userInfo: {
      display: "flex",
      flexDirection: "column"
    },
    userName: {
      fontSize: "18px",
      fontWeight: "600",
      color: "#1f2937",
      marginBottom: "4px"
    },
    userRole: {
      fontSize: "14px",
      color: "#6b7280",
      backgroundColor: "#f3f4f6",
      padding: "4px 12px",
      borderRadius: "20px",
      display: "inline-block",
      fontWeight: "500"
    },
    statsCard: {
      background: "white",
      borderRadius: "16px",
      padding: "25px",
      marginBottom: "30px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
      border: "1px solid #e5e7eb"
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      gap: "20px",
      marginTop: "15px"
    },
    statBox: {
      textAlign: "center",
      padding: "20px",
      borderRadius: "12px",
      background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
      border: "1px solid #e2e8f0",
      transition: "transform 0.2s ease"
    },
    statNumber: {
      fontSize: "28px",
      fontWeight: "700",
      color: "#1f2937",
      marginBottom: "5px"
    },
    statLabel: {
      fontSize: "13px",
      color: "#6b7280",
      fontWeight: "500",
      textTransform: "uppercase",
      letterSpacing: "0.5px"
    },
    createPostCard: {
      background: "white",
      borderRadius: "16px",
      padding: "30px",
      marginBottom: "30px",
      boxShadow: "0 4px 25px rgba(0, 0, 0, 0.06)",
      border: "1px solid #e5e7eb"
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "30px",
      marginTop: "20px"
    },
    inputGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "12px"
    },
    input: {
      width: "100%",
      padding: "16px 20px",
      border: "1.5px solid #d1d5db",
      borderRadius: "12px",
      fontSize: "15px",
      backgroundColor: "white",
      color: "#1f2937",
      transition: "all 0.2s ease",
      fontFamily: "inherit"
    },
    textarea: {
      width: "100%",
      padding: "16px 20px",
      border: "1.5px solid #d1d5db",
      borderRadius: "12px",
      fontSize: "15px",
      minHeight: "180px",
      resize: "vertical",
      backgroundColor: "white",
      color: "#1f2937",
      transition: "all 0.2s ease",
      fontFamily: "inherit",
      lineHeight: "1.6"
    },
    uploadArea: {
      border: "2px dashed #cbd5e1",
      borderRadius: "12px",
      padding: "25px",
      textAlign: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      backgroundColor: "#f8fafc"
    },
    imagePreview: {
      marginTop: "20px",
      borderRadius: "12px",
      overflow: "hidden",
      position: "relative"
    },
    previewImage: {
      width: "100%",
      maxHeight: "300px",
      objectFit: "cover",
      borderRadius: "8px"
    },
    buttonGroup: {
      display: "flex",
      gap: "15px",
      marginTop: "25px"
    },
    primaryButton: {
      padding: "16px 32px",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      color: "white",
      border: "none",
      borderRadius: "12px",
      fontSize: "15px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s ease",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      flex: 1
    },
    secondaryButton: {
      padding: "16px 32px",
      background: "white",
      color: "#6b7280",
      border: "1.5px solid #d1d5db",
      borderRadius: "12px",
      fontSize: "15px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s ease",
      display: "flex",
      alignItems: "center",
      gap: "10px"
    },
    tabs: {
      display: "flex",
      gap: "10px",
      marginBottom: "30px",
      backgroundColor: "white",
      padding: "8px",
      borderRadius: "12px",
      boxShadow: "0 2px 15px rgba(0, 0, 0, 0.04)",
      border: "1px solid #e5e7eb"
    },
    tab: {
      flex: 1,
      padding: "16px 24px",
      background: "none",
      border: "none",
      borderRadius: "8px",
      fontSize: "15px",
      fontWeight: "600",
      cursor: "pointer",
      color: "#6b7280",
      transition: "all 0.2s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "10px"
    },
    activeTab: {
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      color: "white",
      boxShadow: "0 4px 15px rgba(99, 102, 241, 0.3)"
    },
    postsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(500px, 1fr))",
      gap: "25px"
    },
    postCard: {
      background: "white",
      borderRadius: "16px",
      padding: "25px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
      border: "1px solid #e5e7eb",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      display: "flex",
      flexDirection: "column"
    },
    postHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "20px"
    },
    postAuthor: {
      display: "flex",
      alignItems: "center",
      gap: "15px"
    },
    postAvatar: {
      width: "50px",
      height: "50px",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      fontWeight: "bold",
      fontSize: "18px",
      flexShrink: 0
    },
    postMeta: {
      flex: 1
    },
    postName: {
      fontSize: "16px",
      fontWeight: "600",
      color: "#1f2937",
      marginBottom: "6px"
    },
    postDate: {
      fontSize: "13px",
      color: "#9ca3af",
      display: "flex",
      alignItems: "center",
      gap: "8px"
    },
    deleteButton: {
      background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
      border: "none",
      color: "white",
      cursor: "pointer",
      fontSize: "13px",
      fontWeight: "600",
      padding: "10px 20px",
      borderRadius: "8px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.2s ease"
    },
    postImage: {
      width: "100%",
      maxHeight: "400px",
      objectFit: "cover",
      borderRadius: "12px",
      margin: "20px 0",
      cursor: "pointer"
    },
    postContent: {
      flex: 1,
      marginBottom: "20px"
    },
    postTitle: {
      fontSize: "22px",
      fontWeight: "700",
      color: "#1f2937",
      marginBottom: "15px",
      lineHeight: "1.3"
    },
    postBody: {
      fontSize: "15px",
      color: "#4b5563",
      lineHeight: "1.6",
      marginBottom: "20px"
    },
    postActions: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px 0",
      borderTop: "1px solid #e5e7eb",
      borderBottom: "1px solid #e5e7eb",
      marginTop: "auto"
    },
    likeButton: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      background: "none",
      border: "none",
      fontSize: "14px",
      fontWeight: "600",
      color: "#6b7280",
      cursor: "pointer",
      padding: "10px 20px",
      borderRadius: "8px",
      transition: "all 0.2s ease"
    },
    commentSection: {
      marginTop: "20px"
    },
    commentInputGroup: {
      display: "flex",
      gap: "12px",
      marginBottom: "20px"
    },
    commentInput: {
      flex: 1,
      padding: "14px 18px",
      border: "1.5px solid #d1d5db",
      borderRadius: "10px",
      fontSize: "14px",
      backgroundColor: "#f9fafb"
    },
    commentSubmit: {
      padding: "14px 24px",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      color: "white",
      border: "none",
      borderRadius: "10px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "600"
    },
    commentItem: {
      padding: "16px",
      background: "#f9fafb",
      borderRadius: "10px",
      marginBottom: "12px",
      borderLeft: "3px solid #6366f1"
    },
    noPosts: {
      gridColumn: "1 / -1",
      textAlign: "center",
      padding: "60px",
      background: "white",
      borderRadius: "16px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)"
    },
    sidebarLogo: {
      fontSize: "24px",
      fontWeight: "800",
      color: "#6366f1",
      marginBottom: "40px",
      display: "flex",
      alignItems: "center",
      gap: "10px"
    },
    sidebarNav: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      marginTop: "auto"
    },
    navItem: {
      padding: "14px 18px",
      borderRadius: "10px",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      textDecoration: "none",
      color: "#6b7280",
      fontWeight: "500",
      transition: "all 0.2s ease"
    },
    activeNav: {
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      color: "white",
      boxShadow: "0 4px 15px rgba(99, 102, 241, 0.2)"
    },
    loading: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "400px",
      fontSize: "16px",
      color: "#6366f1",
      fontWeight: "500"
    }
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <div style={styles.sidebarLogo}>📝 BlogHub</div>
      </div>
      <div style={styles.mainContent}>
        <div style={styles.loading}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "48px", marginBottom: "20px" }}>✨</div>
            <div>Loading posts...</div>
          </div>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <div style={styles.sidebarLogo}>📝 BlogHub</div>
      </div>
      <div style={styles.mainContent}>
        <div style={{ 
          padding: "40px", 
          background: "white", 
          borderRadius: "16px",
          textAlign: "center",
          color: "#dc2626"
        }}>
          <div style={{ fontSize: "48px", marginBottom: "20px" }}>⚠️</div>
          <div>{error}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarLogo}>
          <span style={{ fontSize: "28px" }}>📝</span>
          BlogHub
        </div>
        
        <div style={styles.userSection}>
          <div style={styles.userAvatar}>
            {userName[0]?.toUpperCase() || "G"}
          </div>
          <div style={styles.userInfo}>
            <div style={styles.userName}>{userName}</div>
            <div style={styles.userRole}>{role}</div>
          </div>
        </div>

        <div style={{ marginTop: "40px" }}>
          <h3 style={{ 
            fontSize: "14px", 
            color: "#9ca3af", 
            textTransform: "uppercase", 
            letterSpacing: "1px",
            marginBottom: "20px"
          }}>
            Quick Stats
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#6b7280", fontSize: "14px" }}>Total Posts</span>
              <span style={{ fontSize: "18px", fontWeight: "700", color: "#6366f1" }}>{posts.length}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#6b7280", fontSize: "14px" }}>My Posts</span>
              <span style={{ fontSize: "18px", fontWeight: "700", color: "#10b981" }}>{posts.filter(p => p.author?._id === userId).length}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#6b7280", fontSize: "14px" }}>Comments</span>
              <span style={{ fontSize: "18px", fontWeight: "700", color: "#f59e0b" }}>
                {posts.reduce((total, post) => total + (post.comments?.length || 0), 0)}
              </span>
            </div>
          </div>
        </div>

       
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={{ fontSize: "32px", fontWeight: "800", color: "#1f2937", marginBottom: "8px" }}>
              Blog Community
            </h1>
            <p style={{ color: "#6b7280", fontSize: "16px" }}>
              Share your thoughts and connect with others
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsCard}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937", marginBottom: "5px" }}>
            Community Overview
          </h2>
          <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "20px" }}>
            Real-time insights about the community
          </p>
          
          <div style={styles.statsGrid}>
            <div style={styles.statBox}>
              <div style={styles.statNumber}>{posts.length}</div>
              <div style={styles.statLabel}>Total Posts</div>
            </div>
            <div style={styles.statBox}>
              <div style={styles.statNumber}>{posts.filter(p => p.author?._id === userId).length}</div>
              <div style={styles.statLabel}>Your Posts</div>
            </div>
            <div style={styles.statBox}>
              <div style={styles.statNumber}>
                {posts.reduce((total, post) => total + (post.likes?.length || 0), 0)}
              </div>
              <div style={styles.statLabel}>Total Likes</div>
            </div>
            <div style={styles.statBox}>
              <div style={styles.statNumber}>
                {posts.reduce((total, post) => total + (post.comments?.length || 0), 0)}
              </div>
              <div style={styles.statLabel}>Comments</div>
            </div>
          </div>
        </div>

        {/* Create Post Section */}
        <div style={styles.createPostCard}>
          <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#1f2937", marginBottom: "25px" }}>
            Create New Post
          </h2>
          
          <div style={styles.formGrid}>
            <div style={styles.inputGroup}>
              <label style={{ fontSize: "14px", fontWeight: "600", color: "#374151", marginBottom: "8px" }}>
                Post Title
              </label>
              <input
                placeholder="What's your post title?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={styles.input}
              />
              
              <label style={{ fontSize: "14px", fontWeight: "600", color: "#374151", marginBottom: "8px", marginTop: "20px" }}>
                Content
              </label>
              <textarea
                placeholder="Share your thoughts with the community..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                style={styles.textarea}
              />
            </div>
            
            <div style={styles.inputGroup}>
              <label style={{ fontSize: "14px", fontWeight: "600", color: "#374151", marginBottom: "8px" }}>
                Add Image (Optional)
              </label>
              <div 
                style={styles.uploadArea}
                onClick={() => document.getElementById('image-upload').click()}
              >
                <div style={{ fontSize: "48px", color: "#cbd5e1", marginBottom: "15px" }}>📷</div>
                <div style={{ fontSize: "16px", fontWeight: "600", color: "#4b5563", marginBottom: "8px" }}>
                  Click to upload image
                </div>
                <div style={{ fontSize: "13px", color: "#9ca3af" }}>
                  PNG, JPG, GIF up to 5MB
                </div>
              </div>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              
              {imagePreview && (
                <div style={styles.imagePreview}>
                  <img src={imagePreview} alt="Preview" style={styles.previewImage} />
                  <button 
                    onClick={() => {
                      setImage(null);
                      setImagePreview(null);
                    }}
                    style={{
                      position: "absolute",
                      top: "15px",
                      right: "15px",
                      background: "#ef4444",
                      color: "white",
                      border: "none",
                      borderRadius: "50%",
                      width: "36px",
                      height: "36px",
                      cursor: "pointer",
                      fontSize: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div style={styles.buttonGroup}>
            <button 
              onClick={createPost} 
              style={{
                ...styles.primaryButton,
                opacity: uploading || !title.trim() || !content.trim() ? 0.7 : 1,
                cursor: uploading || !title.trim() || !content.trim() ? "not-allowed" : "pointer"
              }}
              disabled={uploading || !title.trim() || !content.trim()}
            >
              {uploading ? (
                <>
                  <div style={{ 
                    width: "20px", 
                    height: "20px", 
                    border: "2px solid white", 
                    borderTopColor: "transparent", 
                    borderRadius: "50%", 
                    animation: "spin 1s linear infinite"
                  }}></div>
                  Publishing...
                </>
              ) : (
                <>
                  📝 Publish Post
                </>
              )}
            </button>
            
            <button 
              onClick={clearForm}
              style={styles.secondaryButton}
              type="button"
            >
              🗑️ Clear Form
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button 
            onClick={() => setActiveTab('all')}
            style={{
              ...styles.tab,
              ...(activeTab === 'all' ? styles.activeTab : {})
            }}
          >
            🌐 All Posts ({posts.length})
          </button>
          <button 
            onClick={() => setActiveTab('my')}
            style={{
              ...styles.tab,
              ...(activeTab === 'my' ? styles.activeTab : {})
            }}
          >
            👤 My Posts ({posts.filter(p => p.author?._id === userId).length})
          </button>
        </div>

        {/* Posts Grid */}
        {filteredPosts.length === 0 ? (
          <div style={styles.noPosts}>
            <div style={{ fontSize: "60px", marginBottom: "20px", color: "#cbd5e1" }}>📝</div>
            <h3 style={{ fontSize: "24px", fontWeight: "700", color: "#1f2937", marginBottom: "12px" }}>
              {activeTab === 'my' ? 'No posts from you yet' : 'No posts yet'}
            </h3>
            <p style={{ color: "#6b7280", fontSize: "16px", maxWidth: "400px", margin: "0 auto 30px" }}>
              {activeTab === 'my' 
                ? 'Create your first post to share with the community!' 
                : 'Be the first to create a post!'}
            </p>
            {activeTab === 'my' && (
              <button 
                onClick={() => setActiveTab('all')}
                style={styles.primaryButton}
              >
                Browse Community Posts
              </button>
            )}
          </div>
        ) : (
          <div style={styles.postsGrid}>
            {filteredPosts.map((post) => (
              <div 
                key={post._id} 
                style={styles.postCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow = "0 12px 30px rgba(0, 0, 0, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.05)";
                }}
              >
                {/* Post Header */}
                <div style={styles.postHeader}>
                  <div style={styles.postAuthor}>
                    <div style={styles.postAvatar}>
                      {post.author?.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div style={styles.postMeta}>
                      <div style={styles.postName}>
                        {post.author?.name || "Anonymous"}
                        {post.author?._id === userId && (
                          <span style={{
                            marginLeft: "10px",
                            fontSize: "12px",
                            background: "#10b981",
                            color: "white",
                            padding: "3px 10px",
                            borderRadius: "12px",
                            fontWeight: "500"
                          }}>
                            You
                          </span>
                        )}
                      </div>
                      <div style={styles.postDate}>
                        <span>🕒 {formatDate(post.createdAt)}</span>
                        {post.imageUrl && (
                          <>
                            <span>•</span>
                            <span>📷</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {post.author?._id === userId && (
                    <button 
                      onClick={() => deletePost(post._id)}
                      style={styles.deleteButton}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      🗑️ Delete
                    </button>
                  )}
                </div>

                {/* Post Image */}
                {post.imageUrl && (
                  <img 
                    src={post.imageUrl} 
                    alt={post.title} 
                    style={styles.postImage}
                    onClick={() => window.open(post.imageUrl, '_blank')}
                  />
                )}

                {/* Post Content */}
                <div style={styles.postContent}>
                  <h2 style={styles.postTitle}>{post.title}</h2>
                  <div style={styles.postBody}>{post.content}</div>
                </div>

                {/* Post Actions */}
                <div style={styles.postActions}>
                  <button 
                    onClick={() => likePost(post._id)}
                    style={{
                      ...styles.likeButton,
                      color: post.likedByUser ? "#ef4444" : "#6b7280"
                    }}
                  >
                    {post.likedByUser ? '❤️' : '🤍'} Like ({post.likes?.length || 0})
                  </button>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "20px", color: "#6b7280", fontSize: "14px" }}>
                    <span>💬 {post.comments?.length || 0} comments</span>
                  </div>
                </div>

                {/* Comments Section */}
                <div style={styles.commentSection}>
                  <div style={styles.commentInputGroup}>
                    <input
                      placeholder={`Comment as ${userName}...`}
                      value={comments[post._id] || ""}
                      onChange={(e) =>
                        setComments({ ...comments, [post._id]: e.target.value })
                      }
                      style={styles.commentInput}
                      onKeyPress={(e) => e.key === 'Enter' && addComment(post._id)}
                    />
                    <button 
                      onClick={() => addComment(post._id)}
                      style={{
                        ...styles.commentSubmit,
                        opacity: !comments[post._id]?.trim() ? 0.7 : 1,
                        cursor: !comments[post._id]?.trim() ? "not-allowed" : "pointer"
                      }}
                      disabled={!comments[post._id]?.trim()}
                    >
                      Post
                    </button>
                  </div>

                  {/* Comments List */}
                  {post.comments && post.comments.length > 0 && (
                    <div>
                      {(expandedComments[post._id] 
                        ? post.comments 
                        : post.comments.slice(0, 2)
                      ).map((comment, index) => (
                        <div key={comment._id || index} style={styles.commentItem}>
                          <div style={{ 
                            display: "flex", 
                            justifyContent: "space-between", 
                            alignItems: "center",
                            marginBottom: "8px"
                          }}>
                            <strong style={{ fontSize: "14px", color: "#1f2937", fontWeight: "600" }}>
                              {comment.author?.name || "User"}
                              {comment.author?._id === userId && (
                                <span style={{
                                  marginLeft: "8px",
                                  fontSize: "11px",
                                  background: "#10b981",
                                  color: "white",
                                  padding: "2px 8px",
                                  borderRadius: "10px",
                                  fontWeight: "500"
                                }}>
                                  You
                                </span>
                              )}
                            </strong>
                            <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                              🕒 {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          <p style={{ margin: 0, color: "#4b5563", fontSize: "14px" }}>
                            {comment.content}
                          </p>
                        </div>
                      ))}
                      
                      {post.comments.length > 2 && !expandedComments[post._id] && (
                        <button
                          onClick={() => toggleComments(post._id)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#6366f1",
                            cursor: "pointer",
                            fontSize: "13px",
                            padding: "10px 0",
                            fontWeight: "600",
                            marginTop: "10px"
                          }}
                        >
                          ↓ Show {post.comments.length - 2} more comments
                        </button>
                      )}
                      
                      {expandedComments[post._id] && post.comments.length > 2 && (
                        <button
                          onClick={() => toggleComments(post._id)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#6366f1",
                            cursor: "pointer",
                            fontSize: "13px",
                            padding: "10px 0",
                            fontWeight: "600",
                            marginTop: "10px"
                          }}
                        >
                          ↑ Show less
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            
            input:focus, textarea:focus {
              outline: none;
              border-color: #6366f1;
              box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
            }
            
            button:hover {
              transform: translateY(-2px);
            }
            
            .upload-area:hover {
              border-color: #6366f1;
              background-color: #f0f9ff;
            }
          `}
        </style>
      </div>
    </div>
  );
}