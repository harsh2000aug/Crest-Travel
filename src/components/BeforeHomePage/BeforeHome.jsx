import React, { useState } from "react";
import { FaMapMarkedAlt, FaMoneyBillWave, FaWallet } from "react-icons/fa";
import logo from "../../assets/images/logo.webp";
import { preload } from "react-dom";
import tripHeroImage from "../../assets/images/triphero.webp";
import road from "../../assets/images/road.jpg";
import hotelshow from "../../assets/images/hotelshow.jpg";
import user1 from "../../assets/images/user1.jpg";
import user2 from "../../assets/images/user2.jpg";
import user3 from "../../assets/images/user3.jpg";
import user4 from "../../assets/images/user4.jpg";
import desertImg from "../../assets/images/desertImg.webp";
import resortImg from "../../assets/images/resortImg.png";
import crestLogo from "../../assets/images/crestLogo.webp";
import partner1 from "../../assets/images/partner1.png";
import partner2 from "../../assets/images/partner2.png";
import partner3 from "../../assets/images/partner3.png";
import partner4 from "../../assets/images/partner4.png";
import partner5 from "../../assets/images/partner5.png";
import partner6 from "../../assets/images/partner6.png";
import partner7 from "../../assets/images/partner7.png";
import partner8 from "../../assets/images/partner8.png";
import partner9 from "../../assets/images/partner9.png";
import partner10 from "../../assets/images/partner10.png";
import partner11 from "../../assets/images/partner11.png";
import partner12 from "../../assets/images/partner12.png";
import partner13 from "../../assets/images/partner13.png";
import partner14 from "../../assets/images/partner14.png";
import partner15 from "../../assets/images/partner15.png";
import partner16 from "../../assets/images/partner16.png";
import partner17 from "../../assets/images/partner17.png";
import partner18 from "../../assets/images/partner18.png";
import partner19 from "../../assets/images/partner19.png";
import partner20 from "../../assets/images/partner20.png";
import partner21 from "../../assets/images/partner21.png";
import partner22 from "../../assets/images/partner22.png";
import partner23 from "../../assets/images/partner23.png";
import partner24 from "../../assets/images/partner24.png";
import partner25 from "../../assets/images/partner25.png";
import partner26 from "../../assets/images/partner26.png";
import partner27 from "../../assets/images/partner27.png";
import partner28 from "../../assets/images/partner28.png";
import partner29 from "../../assets/images/partner29.png";
import partner30 from "../../assets/images/partner30.png";
import partner31 from "../../assets/images/partner31.png";
import partner32 from "../../assets/images/partner32.png";
import partner33 from "../../assets/images/partner33.png";
import partner34 from "../../assets/images/partner34.png";
import partner35 from "../../assets/images/partner35.png";
import partner36 from "../../assets/images/partner36.png";
import partner37 from "../../assets/images/partner37.png";
import partner38 from "../../assets/images/partner38.png";
import partner39 from "../../assets/images/partner39.png";
import partner40 from "../../assets/images/partner40.png";
import partner41 from "../../assets/images/partner41.png";
import partner42 from "../../assets/images/partner42.png";
import partner43 from "../../assets/images/partner43.png";
import partner44 from "../../assets/images/partner44.png";
import partner45 from "../../assets/images/partner45.png";
import partner46 from "../../assets/images/partner46.png";
import partner47 from "../../assets/images/partner47.png";
import partner48 from "../../assets/images/partner48.png";
import partner49 from "../../assets/images/partner49.png";
import partner50 from "../../assets/images/partner50.png";
import partner51 from "../../assets/images/partner51.png";
import partner52 from "../../assets/images/partner52.png";
import tutorial1Image from "../../assets/tutorials/tutorial-1.png";
import tutorial2Image from "../../assets/tutorials/tutorial-2.png";
import tutorial3Image from "../../assets/tutorials/tutorial-3.png";
import tutorial4Image from "../../assets/tutorials/tutorial-4.png";
import tutorial5Image from "../../assets/tutorials/tutorial-5.png";
import tutorial6Image from "../../assets/tutorials/tutorial-6.png";
import tutorial7Image from "../../assets/tutorials/tutorial-7.png";
import tutorial8Image from "../../assets/tutorials/tutorial-8.png";
import tutorial9Image from "../../assets/tutorials/tutorial-9.png";
import video1 from "../../assets/tutorials/video1.mp4";
import video2 from "../../assets/tutorials/video2.mp4";
import video3 from "../../assets/tutorials/video3.mp4";
import video4 from "../../assets/tutorials/video4.mp4";
import video5 from "../../assets/tutorials/video5.mp4";
import video6 from "../../assets/tutorials/video6.mp4";
import video7 from "../../assets/tutorials/video7.mp4";
import video8 from "../../assets/tutorials/video8.mp4";
import video9 from "../../assets/tutorials/video9.mp4";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { LuPhoneCall } from "react-icons/lu";

import { useNavigate } from "react-router-dom";
import Header from "../../reuseable-components/Header";
import Footer from "../../reuseable-components/Footer";
import "./BeforeHome.css";

import {
  FaArrowRight,
  FaGem,
  FaShieldAlt,
  FaCrown,
  FaPlane,
  FaLock,
  FaConciergeBell,
  FaChevronDown,
  FaGlobe,
  FaTrophy,
  FaCheckCircle,
  FaCheck,
  FaStar,
  FaSearch,
  FaMedal,
  FaHeadset,
  FaTags,
} from "react-icons/fa";

import { MdAccountCircle, MdConfirmationNumber } from "react-icons/md";
import { BiSolidPurchaseTag } from "react-icons/bi";
import { RiDiscountPercentFill } from "react-icons/ri";
import { Helmet } from "react-helmet-async";

// Offscreen slides stay mounted; pause their animation work until visible.
const pauseOffscreenAutoplay = (swiper) => {
  if (!("IntersectionObserver" in window) || !swiper.autoplay) return;
  swiper.autoplay.stop();
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (swiper.destroyed) return;
      if (entry.isIntersecting) {
        if (!swiper.autoplay.running) swiper.autoplay.start();
      } else if (swiper.autoplay.running) {
        swiper.autoplay.stop();
      }
    },
    { rootMargin: "100px" },
  );
  observer.observe(swiper.el);
  swiper.once("beforeDestroy", () => observer.disconnect());
};

const BeforeHome = ({ personDetails }) => {
  preload(tripHeroImage, { as: "image", fetchPriority: "high" });
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [showAllSignature, setShowAllSignature] = useState(false);
  const [showAllElite, setShowAllElite] = useState(false);
  const [showAllPrestige, setShowAllPrestige] = useState(false);

  const partnerLogos = [
    partner1,
    partner2,
    partner3,
    partner4,
    partner5,
    partner6,
    partner7,
    partner8,
    partner9,
    partner10,
    partner11,
    partner12,
    partner13,
    partner14,
    partner15,
    partner16,
    partner17,
    partner18,
    partner19,
    partner20,
    partner21,
    partner22,
    partner23,
    partner24,
    partner25,
    partner26,
    partner27,
    partner28,
    partner29,
    partner30,
    partner31,
    partner32,
    partner33,
    partner34,
    partner35,
    partner36,
    partner37,
    partner38,
    partner39,
    partner40,
    partner41,
    partner42,
    partner43,
    partner44,
    partner45,
    partner46,
    partner47,
    partner48,
    partner49,
    partner50,
    partner51,
    partner52,
  ];
  return (
    <>
      <Helmet>
        <title>
          Crest Travel Club | Best Travel Club Membership & Discounts
        </title>

        <meta
          name="description"
          content="Crest Club offers travel club membership deals on hotels, resorts, cruises, car rental & flights. Join the best travel reward club and save your hard-earned money."
        />
      </Helmet>

      <section className="tripHero">
        <Header personDetails={personDetails} />
        <div className="tripHero__content">
          <p className="tripHero__tag">Activate VIP Travel Access</p>

          <h1>
            Feel The Luxury In Each <span>Crest Travel Club Membership</span>
          </h1>

          <p className="tripHero__description">
            Crest Travel Club is a travel membership club offering exclusive
            discounts on 5-star hotels, resorts, cruises, car rentals, and
            flights. As one of the best travel club memberships available. This
            Club makes it easy to unlock premium travel benefits, fine dining
            perks, and unbeatable travel club deals — all through a single
            membership.
          </p>

          <div className="tripHero__buttons">
            <button
              className="tripHero__primaryBtn"
              onClick={() => navigate("/join-now")}
            >
              Sign Up Today →
            </button>
          </div>
        </div>
      </section>

      <section className="crest-member-section tb-gap">
        <div className="crest-member-container container">
          <div className="crest-member-image">
            <img
              loading="lazy"
              decoding="async"
              width="1600"
              height="1280"
              src={crestLogo}
              alt="Crest Travel Club"
            />
          </div>

          <div className="crest-member-content">
            <span className="crest-member-tag">
              EXCLUSIVE TRAVEL MEMBERSHIP
            </span>

            <h2 className="crest-member-title">
              Save <span>Up to 40-50%</span> On Every Journey
            </h2>

            <p className="crest-member-description">
              Buy a membership to save extra! This is not just a bait, but our
              promise to make your every single penny a worthwhile investment.
              We are just giving what you deserve. So, take a step ahead, buy a
              membership, and join the community of travelers
            </p>

            <div className="crest-member-benefits">
              <div className="crest-member-item">
                <span>✓</span>
                <p>Up to 40-50% Member Discount</p>
              </div>

              <div className="crest-member-item">
                <span>✓</span>
                <p>Exclusive Member-Only Rates</p>
              </div>

              <div className="crest-member-item">
                <span>✓</span>
                <p>Premium Hotels & Resorts</p>
              </div>

              <div className="crest-member-item">
                <span>✓</span>
                <p>Travel Smarter. Live Better.</p>
              </div>
            </div>

            <button
              onClick={() => navigate("/join-now")}
              className="crest-member-btn"
            >
              Become a Member
            </button>
          </div>
        </div>
      </section>

      <section className="travelBenefits tb-gap">
        <div className="container">
          <p className="travelBenefits__subtitle">THE VOYAGE ELITE ADVANTAGE</p>

          <h2 className="travelBenefits__title">
            Travel Better, Spend Smarter
          </h2>

          <div className="travelBenefits__divider">
            <span></span>
            <div className="travelBenefits__diamond"></div>
            <span></span>
          </div>

          <div className="travelBenefits__grid">
            <div className="travelBenefits__card">
              <div className="travelBenefits__icon">
                <FaGem />
              </div>

              <h3>Hidden Gems</h3>

              <p>
                Discover breathtaking, curated destinations that remain
                untouched by mainstream tourism.
              </p>

              <div className="travelBenefits__line"></div>
            </div>

            <div className="travelBenefits__card">
              <div className="travelBenefits__icon">
                <FaShieldAlt />
              </div>

              <h3>Elite Assurance</h3>

              <p>
                Stop overpaying for luxury. Access verified, member-exclusive
                pricing for premier properties.
              </p>

              <div className="travelBenefits__line"></div>
            </div>

            <div className="travelBenefits__card">
              <div className="travelBenefits__icon">
                <FaCrown />
              </div>

              <h3>Smart Luxury</h3>

              <p>
                Maximize your travel investment with sophisticated booking tools
                and unparalleled rewards.
              </p>

              <div className="travelBenefits__line"></div>
            </div>
          </div>
        </div>
      </section>

      <section className="journeySteps tb-gap">
        <div className="journeySteps__container container">
          <div className="journeySteps__left">
            <div className="journeySteps__imageLarge">
              <img
                loading="lazy"
                decoding="async"
                width="1024"
                height="1536"
                src={desertImg}
                alt="Desert"
              />
            </div>
            {/* <div className="journeySteps__imageSmall">
              <img loading="lazy" decoding="async" src={resortImg} alt="Resort" />
            </div> */}
          </div>
          <div className="journeySteps__right">
            <h2 className="journeySteps__title">
              How To <span>Start</span>
            </h2>

            <div className="journeySteps__card">
              <div className="journeySteps__number">1</div>

              <div className="journeySteps__content">
                <h3>Create Your Account</h3>

                <p>
                  Don’t miss out on grabbing the great deals, fine dining, and
                  great views from your hotel room
                </p>
              </div>

              <div className="journeySteps__icon">
                <MdAccountCircle />
              </div>
            </div>
            <div className="journeySteps__card">
              <div className="journeySteps__number">2</div>

              <div className="journeySteps__content">
                <h3>Search</h3>

                <p>
                  Just like flight booking, search for unlisted fares. This is
                  specifically for members (to view this, a membership purchase
                  is required)
                </p>
              </div>

              <div className="journeySteps__icon">
                <FaSearch />
              </div>
            </div>
            <div className="journeySteps__card">
              <div className="journeySteps__number">3</div>

              <div className="journeySteps__content">
                <h3>Discount (Members Only)</h3>

                <p>
                  Compare prices side-by-side and see the difference for
                  yourself. Who knows, you may get a great discount without
                  spending much
                </p>
              </div>

              <div className="journeySteps__icon">
                <RiDiscountPercentFill />
              </div>
            </div>
            <div className="journeySteps__card">
              <div className="journeySteps__number">4</div>

              <div className="journeySteps__content">
                <h3>Make Purchase</h3>

                <p>
                  After comparing and learning about the great packages, don’t
                  stop yourself from making a purchase
                </p>
              </div>

              <div className="journeySteps__icon">
                <BiSolidPurchaseTag />
              </div>
            </div>
            <div className="journeySteps__card">
              <div className="journeySteps__number">5</div>

              <div className="journeySteps__content">
                <h3>Receive Confirmation</h3>

                <p>
                  As soon as you make the purchase, the confirmation will be
                  sent to your email and message inbox
                </p>
              </div>

              <div className="journeySteps__icon">
                <MdConfirmationNumber />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="partners-section">
        <div className="partners-container">
          <div className="partners-heading">
            <h2>Partner Network</h2>
            <div className="travelBenefits__divider">
              <span></span>
              <div className="travelBenefits__diamond"></div>
              <span></span>
            </div>
          </div>

          <div className="partners-slider-wrapper">
            <Swiper
              onSwiper={pauseOffscreenAutoplay}
              modules={[Autoplay]}
              loop={true}
              speed={2000}
              autoplay={{
                delay: 0,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              slidesPerView={6}
              spaceBetween={20}
              className="partners-swiper"
              breakpoints={{
                0: {
                  slidesPerView: 2,
                  spaceBetween: 12,
                },
                480: {
                  slidesPerView: 3,
                  spaceBetween: 15,
                },
                768: {
                  slidesPerView: 4,
                  spaceBetween: 18,
                },
                1024: {
                  slidesPerView: 5,
                  spaceBetween: 20,
                },
                1280: {
                  slidesPerView: 6,
                  spaceBetween: 20,
                },
              }}
            >
              {partnerLogos.map((logo, index) => (
                <SwiperSlide key={index}>
                  <div className="partner-logo-card">
                    <img
                      loading="lazy"
                      decoding="async"
                      width="400"
                      height="226"
                      src={logo}
                      alt={`Partner ${index + 1}`}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>

      <section className="mp-section tb-gap">
        <div className="container">
          <div className="mp-heading">
            <span className="crest-member-tag">MEMBERSHIP</span>
            <h2>
              Choose The Perfect <span>Membership</span>
            </h2>
            <div className="travelBenefits__divider">
              <span></span>
              <div className="travelBenefits__diamond"></div>
              <span></span>
            </div>
          </div>
          <div className="mp-pricing-wrapper">
            <div className="mp-card mp-signature">
              <div className="mp-plan-top">
                <div className="mp-icon signature-icon">
                  <FaMedal />
                </div>

                <h3>Signature</h3>

                <p>Perfect for getting started</p>

                <div className="mp-price">
                  <h2>$39.99</h2>
                  <span>/ Month</span>
                </div>
              </div>

              <div className="mp-divider"></div>

              {/* <ul
                className={`mp-feature-list ${showAllSignature ? "mp-show-all" : ""}`}
              > */}
              <ul className="mp-feature-list">
                <li>
                  <FaCheck /> Hotels
                </li>

                <li>
                  <FaCheck /> Flights
                </li>

                <li>
                  <FaCheck /> Activities
                </li>

                <li>
                  <FaCheck /> Vacation Rental
                </li>

                <li>
                  <FaCheck /> Cruises
                </li>

                <li>
                  <FaCheck /> Ride Center
                </li>

                <li>
                  <FaCheck /> Tours
                </li>

                <li>
                  <FaCheck /> Events and Tickets
                </li>

                <li>
                  <FaCheck /> Reconfirm.AI Every Hotel Reservation
                </li>

                <li>
                  <FaCheck />
                  Flight Insurance (200K)
                </li>

                <li>
                  <FaCheck />
                  Daily Discounts
                </li>

                <li>
                  <FaCheck />
                  Travel Marketplace + Status Max
                </li>

                <li>
                  <FaCheck />
                  Room Coin Bundle - 40 Room Coins Monthly
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Airport Lounge Access - Unlimited
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    BagAssure - Individual
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Fast Pass Passport and Visa Service
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Member Engagement Service (Curated Deals)
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Luggage Storage
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Private Jet Service
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Medi-Jet Service
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Doc In A Suitcase - Unlimited Vacations
                  </span>
                </li>
              </ul>

              {/* <button
                type="button"
                className="mp-view-benefits"
                onClick={() => setShowAllSignature(!showAllSignature)}
              >
                {showAllSignature ? "Show Less" : "View All Benefits"}
                <FaChevronDown
                  className={showAllSignature ? "mp-rotate-arrow" : ""}
                />
              </button> */}

              <button
                className="mp-btn"
                onClick={() => navigate("/signature-membership")}
              >
                Explore Signature
              </button>
            </div>
            <div className="mp-card mp-featured">
              <div className="mp-popular">MOST POPULAR</div>

              <div className="mp-plan-top">
                <div className="mp-icon elite-icon">
                  <FaGem />
                </div>

                <h3>Elite</h3>

                <p>More rewards. More privileges.</p>

                <div className="mp-price">
                  <h2>$59.99</h2>
                  <span>/ Month</span>
                </div>
              </div>

              <div className="mp-divider"></div>

              {/* <ul
                className={`mp-feature-list ${showAllElite ? "mp-show-all" : ""}`}
              > */}
              <ul className="mp-feature-list">
                <li>
                  <FaCheck /> Hotels
                </li>

                <li>
                  <FaCheck /> Flights
                </li>

                <li>
                  <FaCheck /> Activities
                </li>

                <li>
                  <FaCheck /> Vacation Rental
                </li>

                <li>
                  <FaCheck /> Cruises
                </li>

                <li>
                  <FaCheck /> Ride Center
                </li>

                <li>
                  <FaCheck /> Tours
                </li>

                <li>
                  <FaCheck /> Events and Tickets
                </li>

                <li>
                  <FaCheck /> Reconfirm.AI Every Hotel Reservation
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Airport Lounge Access - Unlimited
                  </span>
                </li>

                <li>
                  <FaCheck /> Flight Insurance (200K)
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> BagAssure - Individual
                  </span>
                </li>

                <li>
                  <FaCheck /> Daily Discounts
                </li>

                <li>
                  <FaCheck /> Travel Marketplace + Status Max
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Fast Pass Passport and Visa Service
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Room Coin Bundle - 60 Room Coins Monthly
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Member Engagement Service (Curated Deals)
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Luggage Storage
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Private Jet Service
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Medi-Jet Service
                  </span>
                </li>

                <li className="locked">
                  <span>
                    <FaLock />
                    Doc In A Suitcase - Unlimited Vacations
                  </span>
                </li>
              </ul>

              {/* <button
                type="button"
                className="mp-view-benefits"
                onClick={() => setShowAllElite(!showAllElite)}
              >
                {showAllElite ? "Show Less" : "View All Benefits"}
                <FaChevronDown
                  className={showAllElite ? "mp-rotate-arrow" : ""}
                />
              </button> */}

              <button
                className="mp-btn"
                onClick={() => navigate("/elite-membership")}
              >
                Explore Elite
              </button>
            </div>
            <div className="mp-card mp-signature">
              <div className="mp-plan-top">
                <div className="mp-icon signature-icon">
                  <FaCrown />
                </div>

                <h3>Prestige</h3>

                <p>Ultimate luxury. Unlimited benefits.</p>

                <div className="mp-price">
                  <h2>$79.99</h2>
                  <span>/ Month</span>
                </div>
              </div>
              <div className="mp-divider"></div>
              {/* <ul
                className={`mp-feature-list ${showAllPrestige ? "mp-show-all" : ""}`}
              > */}
              <ul className="mp-feature-list">
                <li>
                  <FaCheck /> Hotels
                </li>

                <li>
                  <FaCheck /> Flights
                </li>

                <li>
                  <FaCheck /> Activities
                </li>

                <li>
                  <FaCheck /> Vacation Rental
                </li>

                <li>
                  <FaCheck /> Cruises
                </li>

                <li>
                  <FaCheck /> Ride Center
                </li>

                <li>
                  <FaCheck /> Tours
                </li>

                <li>
                  <FaCheck /> Events and Tickets
                </li>

                <li>
                  <FaCheck /> Reconfirm.AI Every Hotel Reservation
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Airport Lounge Access - Unlimited
                  </span>
                </li>

                <li>
                  <FaCheck /> Flight Insurance (200K)
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> BagAssure - Family
                  </span>
                </li>

                <li>
                  <FaCheck /> Daily Discounts
                </li>

                <li>
                  <FaCheck /> Travel Marketplace + Status Max
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Fast Pass Passport and Visa Service
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Room Coin Bundle - 80 Room Coins Monthly
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Member Engagement Service (Curated Deals)
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Luggage Storage
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Private Jet Service
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Medi-Jet Service
                  </span>
                </li>

                <li className="new-feature">
                  <span>
                    <FaCheck /> Doc In A Suitcase - Unlimited Vacations
                  </span>
                </li>
              </ul>

              {/* <button
                type="button"
                className="mp-view-benefits"
                onClick={() => setShowAllPrestige(!showAllPrestige)}
              >
                {showAllPrestige ? "Show Less" : "View All Benefits"}
                <FaChevronDown
                  className={showAllPrestige ? "mp-rotate-arrow" : ""}
                />
              </button> */}

              <button
                className="mp-btn"
                onClick={() => navigate("/prestige-membership")}
              >
                Explore Prestige
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="tb-gap">
        <div className="container">
          <div>
            <p className="eliteTestimonials__subtitle">SERVICE OVERVIEW</p>
            <h2 className="eliteTestimonials__title">
              Multiple Travel Benefits
            </h2>
            <div className="eliteTestimonials__divider">
              <span></span>
              <div className="eliteTestimonials__diamond"></div>
              <span></span>
            </div>
          </div>

          <div className="travel-tutorial-slider">
            <button className="travel-swiper-prev">&#10094;</button>
            <button className="travel-swiper-next">&#10095;</button>
            <Swiper
              modules={[Navigation, Autoplay, Pagination]}
              navigation={{
                prevEl: ".travel-swiper-prev",
                nextEl: ".travel-swiper-next",
              }}
              pagination={{
                clickable: true,
              }}
              slidesPerView={3}
              slidesPerGroup={1}
              slidesPerGroupAuto={false}
              spaceBetween={25}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              loop={false}
              breakpoints={{
                0: {
                  slidesPerView: 1,
                  slidesPerGroup: 1,
                  spaceBetween: 15,
                },
                576: {
                  slidesPerView: 2,
                  slidesPerGroup: 1,
                  spaceBetween: 20,
                },
                992: {
                  slidesPerView: 3,
                  slidesPerGroup: 1,
                  spaceBetween: 25,
                },
              }}
              className="travel-tutorial-swiper"
            >
              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial1Image} alt="Tutorial 1" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video1)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Flight Insurance</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial2Image} alt="Tutorial 2" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video2)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Fast Pass</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial3Image} alt="Tutorial 3" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video3)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Doc in a suitcase</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial4Image} alt="Tutorial 4" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video4)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Daily Discounts</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial5Image} alt="Tutorial 5" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video5)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Airport Lounge Access</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial6Image} alt="Tutorial 6" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video6)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Travel Marketplace</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial7Image} alt="Tutorial 7" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video7)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Private Jet Service</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial8Image} alt="Tutorial 8" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video8)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Medi Jet Service</h3>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="travel-tutorial-card">
                  <div className="travel-tutorial-image">
                    <img src={tutorial9Image} alt="Tutorial 9" />
                    <div className="travel-tutorial-overlay">
                      <button onClick={() => setActiveVideo(video9)}>
                        ▶ View Tutorial
                      </button>
                    </div>
                  </div>
                  <h3>Luggage Storage</h3>
                </div>
              </SwiperSlide>
            </Swiper>
          </div>
        </div>

        {activeVideo && (
          <div
            className="travel-video-modal"
            onClick={() => setActiveVideo(null)}
          >
            <div
              className="travel-video-content"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="travel-video-close"
                onClick={() => setActiveVideo(null)}
              >
                ×
              </button>

              <video src={activeVideo} controls autoPlay playsInline />
            </div>
          </div>
        )}
      </section>

      <section className="eliteTestimonials tb-gap">
        <div className="container">
          <p className="eliteTestimonials__subtitle">TESTIMONIALS</p>

          <h2 className="eliteTestimonials__title">Voices of the Elite</h2>

          <div className="eliteTestimonials__divider">
            <span></span>
            <div className="eliteTestimonials__diamond"></div>
            <span></span>
          </div>

          <Swiper
            onSwiper={pauseOffscreenAutoplay}
            modules={[Autoplay]}
            spaceBetween={30}
            loop={true}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            breakpoints={{
              0: {
                slidesPerView: 1,
              },
              768: {
                slidesPerView: 2,
              },
              1024: {
                slidesPerView: 3,
              },
            }}
          >
            <SwiperSlide>
              <div className="eliteTestimonials__card">
                <div className="eliteTestimonials__stars">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>

                <p className="eliteTestimonials__review">
                  "I had been planning for so long to take a nice vacation trip
                  to Hawaii. However, due to my strict budget, I was unable to
                  find a great deal. But thanks to Crest, I finally got an
                  unforgettable vacation within my budget. Highly recommend"
                </p>

                <div className="eliteTestimonials__user">
                  <img
                    loading="lazy"
                    decoding="async"
                    width="55"
                    height="55"
                    src={user1}
                    alt=""
                  />

                  <div>
                    <h4>Chris</h4>
                    <span>EXECUTIVE TRAVELER</span>
                  </div>
                </div>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="eliteTestimonials__card">
                <div className="eliteTestimonials__stars">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>

                <p className="eliteTestimonials__review">
                  "Initially, I was skeptical about taking the Crest membership
                  as my earlier experience with a different website was not
                  good. But thank god I chose this website and booked my trip.
                  My entire trip went so smoothly. From booking flights to
                  getting a luxury hotel, everything was top-notch"
                </p>

                <div className="eliteTestimonials__user">
                  <img
                    loading="lazy"
                    decoding="async"
                    width="55"
                    height="55"
                    src={user4}
                    alt=""
                  />

                  <div>
                    <h4>Megan</h4>
                    <span>GLOBAL MEMBER</span>
                  </div>
                </div>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="eliteTestimonials__card">
                <div className="eliteTestimonials__stars">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>

                <p className="eliteTestimonials__review">
                  "If you have a luxury taste, go with the Crest Signature
                  membership and thank me later"
                </p>

                <div className="eliteTestimonials__user">
                  <img
                    loading="lazy"
                    decoding="async"
                    width="55"
                    height="55"
                    src={user2}
                    alt=""
                  />

                  <div>
                    <h4>Selina Gomez</h4>
                    <span>ELITE EXPLORER</span>
                  </div>
                </div>
              </div>
            </SwiperSlide>

            <SwiperSlide>
              <div className="eliteTestimonials__card">
                <div className="eliteTestimonials__stars">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>

                <p className="eliteTestimonials__review">
                  "Without a second thought, I am ready to renew my membership
                  with Crest"
                </p>

                <div className="eliteTestimonials__user">
                  <img
                    loading="lazy"
                    decoding="async"
                    width="55"
                    height="55"
                    src={user3}
                    alt=""
                  />

                  <div>
                    <h4>Jasper Collins</h4>
                    <span>GLOBAL MEMBER</span>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          </Swiper>
        </div>
      </section>

      <div className="cm-fixed-btn">
        <a href="tel:+18556691035">
          <span className="cm-call-icon">
            <LuPhoneCall />
          </span>
          <span className="cm-phone-number">+1 (855) 669-1035</span>
        </a>
      </div>

      <Footer />
    </>
  );
};

export default BeforeHome;
