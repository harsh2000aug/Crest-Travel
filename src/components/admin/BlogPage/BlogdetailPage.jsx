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

  // Pagination states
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
        // Pass current page to API
        const data = await fetchPublicBlogs(
          controller.signal,
          currentPage,
          "blog",
        );

        const postsList = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];

        if (data?.success === false) {
          throw new Error("Invalid blog response");
        }

        const blogPosts = postsList.filter((item) => item.type === "blog");

        setPosts(blogPosts);

        // Set pagination response
        if (data?.pagination) {
          setPagination(data.pagination);
        } else {
          setPagination({
            currentPage: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          });
        }

        setLoaded(true);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Fetch Error:", err);
        setPosts([]);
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
      <section className="blogDetailPage__section" aria-busy={isLoading}>
        <section className="blogDetailPage__related">
          {isLoading ? (
            <div className="blogDetailPage__loading">Loading blogs...</div>
          ) : posts.length > 0 ? (
            <>
              <div className="blogDetailPage__cards">
                {posts.map((item, index) => (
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
              {pagination.totalPages > 1 && (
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
            <div className="blogDetailPage__noBlogs">No blogs found.</div>
          )}
        </section>
      </section>

      <Footer />
    </main>
  );
};

export default BlogdetailPage;
