import React, { useState, useEffect } from "react";
import "./adminDash.css";
import { useNavigate } from "react-router-dom";
import { hostname } from "../../../Utils/api/apiUtils";
import logo from "../../../assets/images/logo.png";

const API_BASE_URL = hostname();

const AdminDash = () => {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [entries] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // ==========================================
  // FETCH ALL BLOGS FROM API
  // ==========================================

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      let allPosts = [];
      let page = 1;
      let hasNextPage = true;

      while (hasNextPage) {
        const response = await fetch(
          `${API_BASE_URL}/blog?page=${page}&limit=100`,
        );

        if (!response.ok) {
          throw new Error(`Failed to load data (Status: ${response.status})`);
        }

        const result = await response.json();

        const data = Array.isArray(result.data) ? result.data : [];

        allPosts = [...allPosts, ...data];

        hasNextPage =
          data.length > 0 && Boolean(result.pagination?.hasNextPage);

        page++;
      }

      setPosts(allPosts);
    } catch (err) {
      console.error("Fetch Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all blogs on component mount
  useEffect(() => {
    fetchPosts();
  }, []);

  // ==========================================
  // SEARCH ALL BLOGS
  // ==========================================

  const filteredPosts = posts.filter((post) => {
    const query = search.trim().toLowerCase();

    const title = String(post.title || post.name || "");
    const category = String(post.category || "");
    const slug = String(post.slug || "");

    return (
      title.toLowerCase().includes(query) ||
      category.toLowerCase().includes(query) ||
      slug.toLowerCase().includes(query)
    );
  });

  // ==========================================
  // CLIENT-SIDE PAGINATION
  // ==========================================

  const totalEntries = filteredPosts.length;

  const totalPages = Math.max(1, Math.ceil(totalEntries / entries));

  const activePage = Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * entries;

  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + entries);

  // Reset page whenever search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, entries]);

  // Adjust current page after deleting a blog
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // ==========================================
  // PAGINATION PAGE NUMBERS
  // ==========================================

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    let startPage = Math.max(1, activePage - Math.floor(maxVisiblePages / 2));

    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    startPage = Math.max(1, endPage - maxVisiblePages + 1);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  // ==========================================
  // DELETE BLOG
  // ==========================================

  const handleDelete = async (id) => {
    if (!id) {
      alert("Invalid post ID.");
      return;
    }

    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete post.");
        }

        // Remove deleted blog from local state
        setPosts((prevPosts) =>
          prevPosts.filter((post) => (post._id || post.id) !== id),
        );
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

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

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("blogToken");
    navigate("/login-page");
  };

  return (
    <div className="admin-dashboard">
      {/* HEADER */}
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
        {/* TOP HEADER */}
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

        {/* MAIN CARD */}
        <div className="dash-content-card">
          {/* TOOLBAR */}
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
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                  }}
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* CONTENT STATES */}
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
                  {paginatedPosts.length > 0 ? (
                    paginatedPosts.map((post, idx) => {
                      const postId = post._id || post.id;

                      const displayId = postId || startIndex + idx + 1;

                      const imageUrl = post.image?.startsWith("http")
                        ? post.image
                        : post.image
                          ? `${API_BASE_URL}/${post.image}`
                          : null;

                      return (
                        <tr
                          key={displayId}
                          className="clickable-row"
                          onClick={() => {
                            if (postId) {
                              navigate(`/admin-blog-detail/${postId}`);
                            }
                          }}
                        >
                          {/* ID */}
                          <td className="col-id">
                            #
                            {typeof displayId === "string"
                              ? displayId.slice(-4)
                              : displayId}
                          </td>

                          {/* IMAGE */}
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

                          {/* TITLE */}
                          <td className="col-details">
                            <span className="post-title">
                              {post.title || post.name}
                            </span>

                            <span className="post-slug">/{post.slug}</span>
                          </td>

                          {/* CATEGORY */}
                          <td>
                            <span className="badge-category">
                              {post.category || "Uncategorized"}
                            </span>
                          </td>

                          {/* PUBLISHED DATE */}
                          <td className="col-date">
                            {formatDate(post.createdAt || post.startDate)}
                          </td>

                          {/* ACTIONS */}
                          <td>
                            <div className="action-buttons-group">
                              {/* EDIT */}
                              <button
                                className="btn-icon btn-edit"
                                title="Edit Post"
                                disabled={!postId}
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
                                disabled={!postId}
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

          {/* FOOTER & PAGINATION */}
          {!loading && !error && (
            <div className="dash-footer">
              <span className="footer-info">
                Showing {totalEntries === 0 ? 0 : startIndex + 1} to{" "}
                {Math.min(startIndex + entries, totalEntries)} of {totalEntries}{" "}
                entries
              </span>

              <div className="dash-pagination">
                {/* PREVIOUS BUTTON */}
                <button
                  type="button"
                  disabled={activePage === 1}
                  onClick={() => setCurrentPage(activePage - 1)}
                >
                  Previous
                </button>

                {/* FIRST PAGE */}
                {getPageNumbers()[0] > 1 && (
                  <>
                    <button type="button" onClick={() => setCurrentPage(1)}>
                      1
                    </button>

                    {getPageNumbers()[0] > 2 && (
                      <span className="pagination-dots">...</span>
                    )}
                  </>
                )}

                {/* PAGE NUMBERS */}
                {getPageNumbers().map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    className={activePage === pageNumber ? "active-page" : ""}
                    aria-current={
                      activePage === pageNumber ? "page" : undefined
                    }
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}

                {/* LAST PAGE */}
                {getPageNumbers()[getPageNumbers().length - 1] < totalPages && (
                  <>
                    {getPageNumbers()[getPageNumbers().length - 1] <
                      totalPages - 1 && (
                      <span className="pagination-dots">...</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setCurrentPage(totalPages)}
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                {/* NEXT BUTTON */}
                <button
                  type="button"
                  disabled={activePage >= totalPages}
                  onClick={() => setCurrentPage(activePage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDash;
