import React, { useEffect, useState } from "react";
import "./header.css";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/images/foot-logo.png";
import {
  FaFacebookF,
  FaInstagram,
  FaPinterestP,
  FaYoutube,
  FaTiktok,
  FaLinkedinIn,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { phoneNumberAndMail } from "../store/Services/AllApi";

const Footer = () => {
  const location = useLocation();
  const [mailAndPhone, setMailAndPhone] = useState();
  useEffect(() => {
    const numbersAndMail = async () => {
      try {
        const response = await phoneNumberAndMail();
        setMailAndPhone(response?.data);
      } catch (error) {}
    };
    numbersAndMail();
  }, []);

  const isLoggedIn = !!localStorage.getItem("accessToken");

  return (
    <footer className="luxFooter">
      <div className="luxFooter__container container">
        <div className="luxFooter__left">
          {/* <img src={logo} alt="Logo" className="luxFooter__logo" /> */}
          <p className="luxFooter__text">
            Crest Travel Club is a premium travel membership offering members
            access to travel benefits, hotel and flight options, airport lounge
            access, Room Coins, travel services and exclusive travel
            opportunities. Explore our membership plans and discover the
            benefits available with Signature, Elite and Prestige.
          </p>
        </div>
        <div className="luxFooter__column">
          <span>SERVICES</span>

          <Link to="/blogs">Blogs</Link>
          <Link to="/hotel-blogs">Hotel</Link>
          <Link to="/luggage">Luggage</Link>
        </div>
        <div className="luxFooter__column">
          <span>COMPANY</span>
          <Link to="/about-us">About Us</Link>
          <Link to="/contact-us">Contact Us</Link>
          <Link to="/join-now">Membership</Link>
          <Link
            to="/terms-and-conditions"
            state={{ previousPage: location.pathname }}
          >
            Terms and Conditions
          </Link>
          <Link
            to="/privacy-policy"
            state={{ previousPage: location.pathname }}
          >
            Privacy Policy
          </Link>
          <Link
            to="/refund-and-cancellation-policies"
            state={{ previousPage: location.pathname }}
          >
            Refund and Cancellation Policies
          </Link>
        </div>
        <div className="luxFooter__column">
          <span>CONTACT</span>

          <a href={`mailto:${mailAndPhone?.email || ""}`}>
            {mailAndPhone?.email}
          </a>

          {/* {isLoggedIn ? (
            <>
              <a href={`tel:${mailAndPhone?.before_phone_no || ""}`}>
                {mailAndPhone?.before_phone_no}
              </a>

              <a href={`tel:${mailAndPhone?.after_phone_no || ""}`}>
                {mailAndPhone?.after_phone_no}
              </a>
            </>
          ) : (
            <a href={`tel:${mailAndPhone?.before_phone_no || ""}`}>
              {mailAndPhone?.before_phone_no}
            </a>
          )} */}
          <a href={`tel:${mailAndPhone?.before_phone_no || ""}`}>
            {mailAndPhone?.before_phone_no}
          </a>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${mailAndPhone?.address?.line1},
              ${mailAndPhone?.address?.city}, 
              ${mailAndPhone?.address?.postalCode}`,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {mailAndPhone?.address?.line1} <br /> {mailAndPhone?.address?.city}{" "}
            {mailAndPhone?.address?.postalCode}
          </a>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3666.337646489801!2d-71.32152166890582!3d42.272112616202286!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89e387e0f3937e7f%3A0xf92ce7d9c120310b!2sCrest%20Travel%20Club!5e0!3m2!1sen!2sus!4v1798527802800!5m2!1sen!2sus"
            width="100%"
            height="150"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="Crest Travel Club Location"
          />
        </div>
      </div>
      <div className="luxFooter_copyright">
        <p>© 2026 Crest Travel Club. All rights reserved.</p>
        <div className="luxFooter_social">
          <Link to="https://www.facebook.com/cresttravelclub/" target="_blank">
            <FaFacebookF />
          </Link>
          <Link to="https://www.instagram.com/cresttravelclub/" target="_blank">
            <FaInstagram />
          </Link>
          <Link to="https://www.pinterest.com/cresttravelclub/" target="_blank">
            <FaPinterestP />
          </Link>
          <Link to="https://www.youtube.com/@CrestTravelClub" target="_blank">
            <FaYoutube />
          </Link>
          <Link
            to="https://www.linkedin.com/company/crest-travel-club/"
            target="_blank"
          >
            <FaLinkedinIn />
          </Link>
          <Link to="https://x.com/cresttravelclub" target="_blank">
            <FaXTwitter />
          </Link>
          <Link to="https://www.tiktok.com/@cresttravelclub" target="_blank">
            <FaTiktok />
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
