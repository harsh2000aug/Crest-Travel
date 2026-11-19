import React from "react";
import { Helmet } from "react-helmet-async";
import HeaderInner from "../../reuseable-components/HeaderInner";
import Footer from "../../reuseable-components/Footer";
import { FaEnvelope, FaPhoneAlt, FaComments } from "react-icons/fa";
const CustomerServices = () => {
  return (
    <>
      <Helmet>
        <title>Customer Service | Travel Membership Support</title>
        <meta
          name="description"
          content="Contact Crest Travel Club customer service for help with your membership and travel bookings by email, phone or live chat."
        />
      </Helmet>
      <div className="head-banner1">
        <HeaderInner />
        <div className="banner-text">
          <h1>Customer Service</h1>
          <p>Need help? We are available 24*7</p>
        </div>
      </div>
      <section className="contact-section tb-gap">
        <div className="container">
          <div className="contact-container">
            <div className="contact-card">
              <div className="contact-icon">
                <FaEnvelope />
              </div>

              <div className="contact-content">
                <h3>Email Us</h3>
                <a href="mailto:contact@cresttravelclub.com">
                  contact@cresttravelclub.com
                </a>
                <p>Quick responses within 24 hours.</p>
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-icon">
                <FaPhoneAlt />
              </div>

              <div className="contact-content">
                <h3>Call Us</h3>
                <a href="tel:+18883779065">+1 (888) 377-9065</a>
                <p>Quick responses within 24 hours.</p>
              </div>
            </div>

            {/* <div className="contact-card">
              <div className="contact-icon">
                <FaComments />
              </div>

              <div className="contact-content">
                <h3>Live Chat</h3>
                <span>Chat with our travel experts</span>
                <p>Instant support from our team.</p>
              </div>
            </div> */}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default CustomerServices;
