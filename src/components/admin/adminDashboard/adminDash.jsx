import React, { useState, useEffect } from "react";
import "./adminDash.css";
import { useNavigate } from "react-router-dom";
import { hostname } from "../../../Utils/api/apiUtils";
import logo from "../../../assets/images/logo.png";

const API_BASE_URL = hostname();

const AdminDash = () => {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 9,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const navigate = useNavigate();

  const fetchPosts = async (page = currentPage, limit = entries) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_BASE_URL}/blog?page=${page}&limit=${limit}`,
      );

      if (!response.ok) {
        throw new Error(`Failed to load data (Status: ${response.status})`);
      }

      const result = await response.json();

      setPosts(Array.isArray(result.data) ? result.data : []);

      setPagination(
        result.pagination || {
          currentPage: 1,
          limit,
          totalRecords: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      );
    } catch (err) {
      console.error("Fetch Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(currentPage, entries);
  }, [currentPage, entries]);

  const filteredPosts = posts.filter((post) => {
    const title = post.title || post.name || "";
    const category = post.category || "";
    const slug = post.slug || "";

    const query = search.toLowerCase();

    return (
      title.toLowerCase().includes(query) ||
      category.toString().toLowerCase().includes(query) ||
      slug.toLowerCase().includes(query)
    );
  });

  const totalEntries = pagination.totalRecords;
  const totalPages = pagination.totalPages;
  const startIndex = (pagination.currentPage - 1) * pagination.limit;

  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + entries);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete post.");
        }

        if (posts.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        } else {
          fetchPosts(currentPage, entries);
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";

    const date = new Date(dateStr);

    return isNaN(date.getTime())
      ? dateStr
      : date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
  };

  const handleLogout = () => {
    localStorage.removeItem("blogToken");

    navigate("/login-page");
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        {/* LOGO */}
        <div className="admin-header__logo" onClick={() => navigate("/")}>
          <img src={logo} alt="Logo" />
        </div>

        {/* LOGOUT */}
        <button
          type="button"
          className="admin-header__logout"
          onClick={handleLogout}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>

          <span>Logout</span>
        </button>
      </header>
      <div className="dash-container">
        {/* Top Header */}
        <div className="dash-header-card">
          <div>
            <h1 className="dash-title">Posts Management</h1>

            <p className="dash-subtitle">
              Manage, search, and organize all published articles
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={() => navigate("/admin-addpost")}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>

              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add New Post
          </button>
        </div>

        {/* Main Card */}
        <div className="dash-content-card">
          {/* Toolbar */}
          <div className="dash-toolbar">
            <div className="dash-search-box">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8"></circle>

                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>

              <input
                type="text"
                placeholder="Search by Title..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />

              {search && (
                <button className="clear-search" onClick={() => setSearch("")}>
                  ×
                </button>
              )}
            </div>
          </div>

          {/* Content States */}

          {loading ? (
            <div className="dash-state-container">
              <div className="spinner"></div>
              <p>Fetching articles...</p>
            </div>
          ) : error ? (
            <div className="dash-state-container error">
              <p>Something went wrong: {error}</p>

              <button className="btn-retry" onClick={fetchPosts}>
                Try Again
              </button>
            </div>
          ) : (
            <div className="dash-table-wrapper">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th style={{ width: "80px" }}>#ID</th>

                    <th>Image</th>

                    <th>Title</th>

                    <th>Category</th>

                    <th>Published Date</th>

                    <th
                      style={{
                        textAlign: "right",
                        width: "160px",
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPosts.length > 0 ? (
                    filteredPosts.map((post, idx) => {
                      const postId =
                        post._id || post.id || startIndex + idx + 1;

                      const imageUrl = post.image?.startsWith("http")
                        ? post.image
                        : post.image
                          ? `${API_BASE_URL}/${post.image}`
                          : null;

                      return (
                        <tr
                          key={postId}
                          className="clickable-row"
                          onClick={() =>
                            navigate(`/admin-blog-detail/${postId}`)
                          }
                        >
                          <td className="col-id">
                            #
                            {typeof postId === "string"
                              ? postId.slice(-4)
                              : postId}
                          </td>

                          <td>
                            <div className="thumbnail-box">
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={post.imageAlt || "Thumbnail"}
                                />
                              ) : (
                                <div className="no-image-placeholder">
                                  No Image
                                </div>
                              )}
                            </div>
                          </td>

                          <td className="col-details">
                            <span className="post-title">
                              {post.title || post.name}
                            </span>

                            <span className="post-slug">/{post.slug}</span>
                          </td>

                          <td>
                            <span className="badge-category">
                              {post.category || "Uncategorized"}
                            </span>
                          </td>

                          <td className="col-date">
                            {formatDate(post.createdAt || post.startDate)}
                          </td>

                          <td>
                            <div className="action-buttons-group">
                              {/* EDIT */}
                              <button
                                className="btn-icon btn-edit"
                                title="Edit Post"
                                onClick={(e) => {
                                  e.stopPropagation();

                                  navigate(`/admin-addpost?edit=${postId}`);
                                }}
                              >
                                Edit
                              </button>

                              {/* DELETE */}
                              <button
                                className="btn-icon btn-delete"
                                title="Delete Post"
                                onClick={(e) => {
                                  e.stopPropagation();

                                  handleDelete(postId);
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="dash-empty-state">
                        No matching records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer & Pagination */}

          <div className="dash-footer">
            <span className="footer-info">
              Showing {totalEntries === 0 ? 0 : startIndex + 1} to{" "}
              {Math.min(startIndex + posts.length, totalEntries)} of{" "}
              {totalEntries} entries
            </span>

            <div className="dash-pagination">
              <button
                disabled={!pagination.hasPrevPage || loading}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span className="pagination-page">
                Page {pagination.currentPage} of {pagination.totalPages || 1}
              </span>

              <button
                disabled={!pagination.hasNextPage || loading}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDash;
