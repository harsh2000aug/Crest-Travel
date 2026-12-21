import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { serializeBlogSchema } from "../../../Utils/seo/schema";
import { fetchPublicBlogs, hostname } from "../../../Utils/api/apiUtils";
import Footer from "../../../reuseable-components/Footer";
import Header from "../../../reuseable-components/Header";

const HotelBlogDetails = () => {
    const { slug } = useParams();
    const location = useLocation();

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [openFaq, setOpenFaq] = useState(null);
    const [error, setError] = useState("");
    const [latestBlogs, setLatestBlogs] = useState([]);
    const API_BASE_URL = hostname();

    useEffect(() => {
        const controller = new AbortController();

        const fetchBlog = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await fetchPublicBlogs(controller.signal);

                const blogs = Array.isArray(result)
                    ? result
                    : Array.isArray(result?.data)
                        ? result.data
                        : [];

                if (result?.success === false || !Array.isArray(blogs)) {
                    throw new Error("Failed to fetch hotel blogs");
                }

                const selectedBlog = blogs.find(
                    (item) => item.slug === slug && item.type === "hotel"
                );

                if (!selectedBlog) {
                    setBlog(null);
                    setError("Blog not found");
                    return;
                }

                const blogId = selectedBlog._id;

                const blogResponse = await fetch(`${API_BASE_URL}/blog/${blogId}`, {
                    signal: controller.signal,
                });

                if (!blogResponse.ok) {
                    throw new Error("Failed to fetch blog");
                }

                const blogResult = await blogResponse.json();

                const hotelBlog = blogResult?.data || blogResult;

                if (blogResult?.success === false || !hotelBlog) {
                    setBlog(null);
                    setError("Blog not found");
                } else {
                    setBlog(hotelBlog);
                }

                const latest = blogs
                    .filter(
                        (item) => item.slug !== slug && item.type === "hotel"
                    )
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5);

                setLatestBlogs(latest);
            } catch (error) {
                if (controller.signal.aborted) return;

                console.error("Error fetching blog:", error);
                setError("Unable to load blog.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchBlog();

        return () => controller.abort();
    }, [slug, API_BASE_URL]);

    const formatDate = (dateString) => {
        if (!dateString) return "";

        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

    const blogSchema = useMemo(() => {
        if (!blog) return "";

        if (typeof blog.schemaCode === "string" && blog.schemaCode.trim()) {
            try {
                return serializeBlogSchema(blog.schemaCode);
            } catch (error) {
                console.error("Invalid schemaCode JSON for blog:", blog.slug, error);
            }
        }

        const url = "https://www.cresttravelclub.com/hotel-blogs/" + blog.slug;
        let image;
        if (blog.image) {
            try {
                image = new URL(blog.image, API_BASE_URL + "/").href;
            } catch {
                // A malformed optional image must not prevent the article rendering.
            }
        }
        return JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": url + "#article",
            url,
            mainEntityOfPage: url,
            headline: blog.title || blog.metaTitle || "Travel Blog",
            description: blog.metaDescription || blog.shortDescription || undefined,
            image,
            datePublished: blog.createdAt || undefined,
            dateModified: blog.updatedAt || blog.createdAt || undefined,
            ...(blog.authorName && {
                author: { "@type": "Person", name: blog.authorName },
            }),
        }).replace(/</g, "\\u003c");
    }, [blog, API_BASE_URL]);

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });
    }, [slug]);

    const getImageUrl = (image) => {
        if (!image) return "";

        if (image.startsWith("http://") || image.startsWith("https://")) {
            return image;
        }

        const cleanBase = API_BASE_URL.endsWith("/")
            ? API_BASE_URL.slice(0, -1)
            : API_BASE_URL;

        const cleanImage = image.startsWith("/") ? image : `/${image}`;

        return `${cleanBase}${cleanImage}`;
    };

    if (loading) {
        return (
            <div className="tripoFullBlogPage">
                <div className="tripoFullBlogLoading">
                    <div className="tripoFullBlogSpinner"></div>
                    <p>Loading blog...</p>
                </div>
            </div>
        );
    }

    if (error || !blog) {
        return (
            <>
                <Header />

                <div className="tripoFullBlogPage">
                    <div className="tripoFullBlogError">
                        <h2>Blog Not Found</h2>

                        <p>{error || "The blog you are looking for does not exist."}</p>
                    </div>
                </div>

                <Footer />
            </>
        );
    }

    const metaTitle = blog.metaTitle || blog.title || "Travel Blog";
    const metaDescription =
        blog.metaDescription ||
        blog.shortDescription ||
        "Discover exclusive travel benefits with Crest Travel Club.";
    const blogUrl = `https://www.cresttravelclub.com/hotel-blogs/${blog.slug}`;
    let ogImage = (blog.image || "").replace(/^http:\/\//, "https://");
    if (
        ogImage &&
        !ogImage.startsWith("https://") &&
        !ogImage.startsWith("blob:")
    ) {
        const cleanPath = ogImage.startsWith("/") ? ogImage.slice(1) : ogImage;
        const cleanBase = API_BASE_URL.endsWith("/")
            ? API_BASE_URL.slice(0, -1)
            : API_BASE_URL;
        ogImage = `${cleanBase}/${cleanPath}`;
    }

    return (
        <>
            <Helmet>
                <title>{metaTitle}</title>
                <meta name="description" content={metaDescription} />
                <meta property="og:title" content={metaTitle} />
                <meta property="og:description" content={metaDescription} />
                {ogImage && <meta property="og:image" content={ogImage} />}
                <meta property="og:url" content={blogUrl} />
                <meta property="og:type" content="article" />
                <meta property="og:site_name" content="Crest Travel Club" />
                <meta
                    property="og:image:alt"
                    content={blog.imageAlt || blog.title || "Crest Travel Club"}
                />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={metaTitle} />
                <meta name="twitter:description" content={metaDescription} />
                {ogImage && <meta name="twitter:image" content={ogImage} />}
                {blogSchema && (
                    <script id="blog-schema" type="application/ld+json">
                        {blogSchema}
                    </script>
                )}
            </Helmet>

            <div className="blog-header">
                <Header />
            </div>

            <main
                className="tripoFullBlogPage"
                data-prerender-ready={
                    blog.slug === slug ? location.pathname : undefined
                }
            >
                <div className="container">
                    <div className="blog-content">
                        <div className="blog-left">
                            {/* Title */}
                            <h1 className="tripoFullBlogTitle">{blog.title}</h1>

                            {blog.image && (
                                <div className="tripoFullBlogHero">
                                    <img
                                        src={getImageUrl(blog.image)}
                                        alt={blog.imageAlt || blog.title}
                                        width={660}
                                        height={320}
                                        loading="eager"
                                        fetchPriority="high"
                                        decoding="async"
                                        className="tripoFullBlogHeroImage"
                                    />
                                </div>
                            )}

                            <div className="tripoFullBlogDate">
                                <span>Published</span>

                                <strong>{formatDate(blog.createdAt)}</strong>
                            </div>

                            <div className="tripoFullBlogAuthorBoxContent">
                                <span className="tripoFullBlogWrittenBy">Written by</span>

                                <span className="tripoFullBlogAuthorBoxName">
                                    {blog.authorName || "Admin"}
                                </span>

                                {blog.instagramLink && (
                                    <a
                                        href={blog.instagramLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="tripoFullBlogInstagram"
                                    >
                                        Instagram
                                    </a>
                                )}
                            </div>

                            {blog.shortDescription && (
                                <p className="tripoFullBlogDescription">
                                    {blog.shortDescription}
                                </p>
                            )}

                            <article className="tripoFullBlogContent">
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: blog.content || "",
                                    }}
                                />
                            </article>

                            {blog.faqs?.length > 0 && (
                                <section className="tripoFullBlogFaqSection">
                                    <p className="tripoFullBlogFaqHeading">
                                        Frequently Asked Questions
                                    </p>

                                    <div className="tripoFullBlogFaqList">
                                        {[...blog.faqs]
                                            .filter((faq) => faq.status === "active")
                                            .sort((a, b) => a.sortOrder - b.sortOrder)
                                            .map((faq, index) => (
                                                <div
                                                    key={faq._id || index}
                                                    className="tripoFullBlogFaqItem"
                                                >
                                                    <button
                                                        type="button"
                                                        className="tripoFullBlogFaqQuestion"
                                                        onClick={() =>
                                                            setOpenFaq(openFaq === index ? null : index)
                                                        }
                                                    >
                                                        <span>{faq.question}</span>

                                                        <span
                                                            className={`tripoFullBlogFaqIcon ${openFaq === index
                                                                ? "tripoFullBlogFaqIconOpen"
                                                                : ""
                                                                }`}
                                                        >
                                                            +
                                                        </span>
                                                    </button>

                                                    {openFaq === index && (
                                                        <div className="tripoFullBlogFaqAnswer">
                                                            {faq.answer}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                    </div>
                                </section>
                            )}

                            <section className="tripoFullBlogAuthorBox">
                                {blog.authorImage && (
                                    <img
                                        src={getImageUrl(blog.authorImage)}
                                        alt={blog.authorName || "Author"}
                                        width={80}
                                        height={80}
                                        loading="lazy"
                                        decoding="async"
                                        className="tripoFullBlogAuthorBoxImage"
                                    />
                                )}

                                <div className="tripoFullBlogAuthorBoxContent">
                                    <span className="tripoFullBlogWrittenBy">Written by</span>

                                    <span className="tripoFullBlogAuthorBoxName">
                                        {blog.authorName || "Admin"}
                                    </span>

                                    {blog.authorBio && (
                                        <p className="tripoFullBlogAuthorBoxBio">
                                            {blog.authorBio}
                                        </p>
                                    )}

                                    {blog.instagramLink && (
                                        <a
                                            href={blog.instagramLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="tripoFullBlogInstagram"
                                        >
                                            Instagram
                                        </a>
                                    )}
                                </div>
                            </section>
                        </div>
                        <div className="blog-right">
                            <aside className="tripoLatestBlogsSidebar">
                                <span className="tripoLatestBlogsHeading">
                                    Latest Hotel Blogs
                                </span>

                                <div className="tripoLatestBlogsList">
                                    {latestBlogs.length > 0 ? (
                                        latestBlogs.map((latestBlog) => (
                                            <Link
                                                key={latestBlog._id || latestBlog.slug}
                                                to={`/hotel-blogs/${latestBlog.slug}`}
                                                className="tripoLatestBlogCard"
                                            >
                                                {latestBlog.image && (
                                                    <div className="tripoLatestBlogImageWrapper">
                                                        <img
                                                            src={getImageUrl(latestBlog.image)}
                                                            alt={latestBlog.imageAlt || latestBlog.title}
                                                            width={100}
                                                            height={75}
                                                            className="tripoLatestBlogImage"
                                                            loading="lazy"
                                                            decoding="async"
                                                        />
                                                    </div>
                                                )}

                                                <div className="tripoLatestBlogInfo">
                                                    <span className="tripoLatestBlogTitle">
                                                        {latestBlog.title}
                                                    </span>

                                                    <div className="tripoLatestBlogDate">
                                                        {formatDate(latestBlog.createdAt)}
                                                    </div>
                                                </div>
                                            </Link>
                                        ))
                                    ) : (
                                        <div className="noCurrentBlog">
                                            No hotel blogs available.
                                        </div>
                                    )}
                                </div>
                            </aside>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
};

export default HotelBlogDetails;
