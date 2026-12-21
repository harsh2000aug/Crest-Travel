import React, { useEffect, useState } from "react";
import Header from "../../../reuseable-components/Header";
import Footer from "../../../reuseable-components/Footer";
import { fetchPublicBlogs, hostname } from "../../../Utils/api/apiUtils";
import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const HotelBlogs = () => {
    const API_BASE_URL = hostname();
    const location = useLocation();
    const [loaded, setLoaded] = useState(false);

    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        const fetchPosts = async () => {
            try {
                const data = await fetchPublicBlogs(controller.signal);

                const postsList = Array.isArray(data) ? data : data?.data;
                if (!Array.isArray(postsList) || data?.success === false) {
                    throw new Error("Invalid blog response");
                }

                const hotelPosts = postsList.filter(
                    (item) => item.type === "hotel"
                );

                setPosts(hotelPosts);
                setLoaded(true);
            } catch (err) {
                if (controller.signal.aborted) return;
                console.error("Fetch Error:", err);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        fetchPosts();
        return () => controller.abort();
    }, [API_BASE_URL]);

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
                    <span className="blogDetailPage__headerTag">Hootel Blog</span>

                    <h1 className="blogDetailPage__headerTitle">Hotel Blog Details</h1>

                    <p className="blogDetailPage__headerText">
                        Discover travel stories, tips, destinations and inspiration.
                    </p>
                </div>
            </section>

            {/* Blog Cards */}
            <section className="blogDetailPage__section" aria-busy={isLoading}>
                <section className="blogDetailPage__related">
                    <div className="blogDetailPage__cards">
                        {posts.map((item, index) => (
                            <Link
                                className="blogDetailPage__relatedCard"
                                key={item?._id}
                                to={item?.slug ? `/hotel-blogs/${item.slug}` : "/hotel-blogs"}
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

                                    <span className="blogDetailPage__readMore">Read More →</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </section>

            <Footer />
        </main>
    );
};

export default HotelBlogs;

