import React, { useEffect, useState } from "react";
import "./Blogpage.css";
import Header from "../../../reuseable-components/Header";
import Footer from "../../../reuseable-components/Footer";
import { fetchPublicBlogs, hostname } from "../../../Utils/api/apiUtils";
import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const BlogdetailPage = () => {
  const API_BASE_URL = hostname();
  const location = useLocation();

  const [loaded, setLoaded] = useState(false);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchPosts, setSearchPosts] = useState([]);
  const [completedQuery, setCompletedQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(() => {
    return Number(sessionStorage.getItem("blogCurrentPage")) || 1;
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchPosts = async () => {
      setIsLoading(true);

      try {
        const data = await fetchPublicBlogs(
          controller.signal,
          currentPage,
          "blog",
        );

        if (controller.signal.aborted) return;

        console.log("Blog API Response:", data);

        if (data?.success === false) {
          throw new Error("Invalid blog response");
        }

        const postsList = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];

        const blogPosts = postsList.filter((item) => item.type === "blog");

        console.log("Blog Posts:", blogPosts);

        setPosts(blogPosts);

        setPagination(
          data?.pagination || {
            currentPage: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        );

        setLoaded(true);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Fetch Error:", err);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchPosts();

    return () => controller.abort();
  }, [API_BASE_URL, currentPage]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const truncateWords = (text, wordLimit = 10) => {
    if (!text) return "";

    const words = text.trim().split(/\s+/);

    if (words.length <= wordLimit) {
      return text;
    }

    return words.slice(0, wordLimit).join(" ") + " [...]";
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.totalPages || page === currentPage) {
      return;
    }

    setCurrentPage(page);

    // Save current page in sessionStorage
    sessionStorage.setItem("blogCurrentPage", String(page));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setSearchPosts([]);
      setSearchError("");
      setIsSearching(false);
      setCompletedQuery("");
      return;
    }

    const controller = new AbortController();

    setIsSearching(true);
    setSearchError("");
    setSearchPosts([]);

    const timer = setTimeout(async () => {
      try {
        // Direct search API call
        const response = await fetch(
          `https://backend.tripoairllc.com/blog/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          throw new Error(`Search API failed: ${response.status}`);
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        console.log("Search API Response:", data);

        if (data?.success === false) {
          throw new Error("Invalid search response");
        }

        const postsList = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.blogs)
            ? data.blogs
            : Array.isArray(data?.results)
              ? data.results
              : Array.isArray(data)
                ? data
                : null;

        if (!postsList) {
          throw new Error("Unexpected search response structure");
        }

        const blogPosts = postsList.filter(
          (item) => !item?.type || item.type === "blog",
        );

        setSearchPosts(blogPosts);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Search API Error:", err);

        setSearchPosts([]);
        setSearchError("Unable to search blogs. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setCompletedQuery(query);
          setIsSearching(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const isSearchActive = searchQuery.trim().length > 0;

  const filteredPosts = isSearchActive ? searchPosts : posts;

  const showLoading = isSearchActive
    ? isSearching || completedQuery !== searchQuery.trim()
    : isLoading;

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
    });
  }, []);

  return (
    <main
      className="blogDetailPage"
      data-prerender-ready={loaded ? location.pathname : undefined}
    >
      <Helmet>
        <title>Travel Blog | Tips, Destinations and Stories</title>
        <meta
          name="description"
          content="Explore travel tips, destination guides and stories from Crest Travel Club to help plan your next trip."
        />
      </Helmet>

      {/* Page Header */}
      <section className="blogDetailPage__header">
        <Header />

        <div className="blogDetailPage__headerContainer">
          <span className="blogDetailPage__headerTag">Travel Blog</span>

          <h1 className="blogDetailPage__headerTitle">Blog Details</h1>

          <p className="blogDetailPage__headerText">
            Discover travel stories, tips, destinations and inspiration.
          </p>
        </div>
      </section>

      {/* Blog Cards */}
      <section className="blogDetailPage__section" aria-busy={showLoading}>
        <section className="blogDetailPage__related">
          <div className="blogDetailPage__searchWrapper">
            <div className="blogDetailPage__sectionHeading">
              <span className="blogDetailPage__sectionTag">
                Explore & Discover
              </span>

              <h2>Latest Travel Blogs</h2>
            </div>
            <div className="blogDetailPage__searchBox">
              <svg
                className="blogDetailPage__searchIcon"
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>

              <input
                type="text"
                placeholder="Search blogs, destinations, travel tips..."
                aria-label="Search blogs"
                className="blogDetailPage__searchInput"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              {searchQuery && (
                <button
                  type="button"
                  className="blogDetailPage__clearSearch"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                >
                  ×
                </button>
              )}
            </div>
          </div>
          {showLoading ? (
            <div className="blogDetailPage__loading">
              {isSearchActive ? "Searching blogs..." : "Loading blogs..."}
            </div>
          ) : isSearchActive && searchError ? (
            <div className="blogDetailPage__noBlogs">{searchError}</div>
          ) : filteredPosts.length > 0 ? (
            <>
              <div className="blogDetailPage__cards">
                {filteredPosts.map((item, index) => (
                  <Link
                    className="blogDetailPage__relatedCard"
                    key={item?._id}
                    to={item?.slug ? `/blogs/${item.slug}` : "/blogs"}
                  >
                    <div className="blogDetailPage__relatedImage">
                      <img
                        src={item?.image}
                        width="660"
                        height="360"
                        alt={item?.imageAlt || item?.title}
                        loading={index < 3 ? "eager" : "lazy"}
                        decoding="async"
                      />
                    </div>

                    <div className="blogDetailPage__relatedInfo">
                      <small>{formatDate(item?.createdAt)}</small>

                      <h3>{item?.title}</h3>

                      <p>{truncateWords(item?.shortDescription, 15)}</p>

                      <span className="blogDetailPage__readMore">
                        Read More →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {!isSearchActive && pagination.totalPages > 1 && (
                <div className="blogDetailPage__pagination">
                  <button
                    type="button"
                    className="blogDetailPage__pageBtn"
                    disabled={!pagination.hasPreviousPage}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    ← Previous
                  </button>

                  <div className="blogDetailPage__pageNumbers">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, index) => index + 1,
                    ).map((page) => (
                      <button
                        type="button"
                        key={page}
                        className={`blogDetailPage__pageNumber ${
                          currentPage === page ? "active" : ""
                        }`}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="blogDetailPage__pageBtn"
                    disabled={!pagination.hasNextPage}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="blogDetailPage__noBlogs">
              {searchQuery.trim() ? (
                <>
                  <h3>No blogs found</h3>

                  <p>
                    No results found for "{searchQuery}". Try searching with a
                    different keyword.
                  </p>

                  <button
                    type="button"
                    className="blogDetailPage__resetSearch"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear Search
                  </button>
                </>
              ) : (
                "No blogs found."
              )}
            </div>
          )}
        </section>
      </section>

      <Footer />
    </main>
  );
};

export default BlogdetailPage;
