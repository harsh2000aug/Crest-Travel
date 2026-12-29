import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Helmet } from "react-helmet-async";
import Footer from "../../reuseable-components/Footer";
import { MdEmail, MdPhoneInTalk, MdArrowOutward } from "react-icons/md";
import Header from "../../reuseable-components/Header";
import { contactForm, phoneNumberAndMail } from "../../store/Services/AllApi";
import { toast } from "react-toastify";
const ContactUs = () => {
  const [mailAndPhone, setMailAndPhone] = useState();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await contactForm({
        body: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          subject: data.subject,
          message: data.message,
        },
      });
      toast.success(res.message);
      reset();
    } catch (error) {
      console.log("Contact form error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const numbersAndMail = async () => {
      try {
        const response = await phoneNumberAndMail();
        setMailAndPhone(response?.data);
      } catch (error) {}
    };
    numbersAndMail();
  }, []);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
    });
  }, []);

  const isLoggedIn = !!localStorage.getItem("accessToken");
  return (
    <>
      <Helmet>
        <title>Contact Us | Crest Travel Club Support & Membership Help</title>
        <meta
          name="description"
          content="Have questions about your Crest Travel Club membership, Room Coins, or upcoming bookings? Contact our travel support team for fast, personalized assistance."
        />
      </Helmet>

      <section className="about-page">
        {isLoggedIn ? <HeaderInner /> : <Header />}
        <div className="hero-about">
          <div className="overlay">
            <span className="tm-badge">
              We’re Here to Help You Travel Smarter
            </span>
            <h1>Contact Crest Travel Club</h1>
          </div>
        </div>
      </section>

      <section className="ctc-contact-section">
        <div className="ctc-contact-container">
          <div className="ctc-contact-info">
            <span className="ctc-contact-tag">GET IN TOUCH</span>

            <h2>
              We're Here to <span>Help You</span>
            </h2>

            <p className="ctc-contact-description">
              Have questions about your travel membership or need assistance
              with your booking? Our team is always ready to help you.
            </p>

            {/* Email Card */}
            <div className="ctc-contact-info-card">
              <div className="ctc-contact-icon">
                <MdEmail />
              </div>

              <div className="ctc-contact-info-content">
                <h3>Email Us</h3>

                <a href={`mailto:${mailAndPhone?.email || ""}`}>
                  {mailAndPhone?.email}
                </a>

                <p>We’re just an email away. Reach out anytime!</p>
              </div>
            </div>

            {/* Phone Card */}
            <div className="ctc-contact-info-card">
              <div className="ctc-contact-icon">
                <MdPhoneInTalk />
              </div>

              <div className="ctc-contact-info-content">
                <h3>Call Us</h3>

                <a href={`tel:${mailAndPhone?.before_phone_no || ""}`}>
                  {mailAndPhone?.before_phone_no}
                </a>

                <p>Speak directly with our friendly support team</p>
              </div>
            </div>

            {/* Address Card */}
            <div className="ctc-contact-info-card">
              <div className="ctc-contact-icon">
                <MdPhoneInTalk />
              </div>

              <div className="ctc-contact-info-content">
                <h3>Visit Us</h3>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${mailAndPhone?.address?.line1},
              ${mailAndPhone?.address?.city}, 
              ${mailAndPhone?.address?.postalCode}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {mailAndPhone?.address?.line1} <br />{" "}
                  {mailAndPhone?.address?.city}{" "}
                  {mailAndPhone?.address?.postalCode}
                </a>

                <p>We'd love to welcome you. Find us at our office</p>
              </div>
            </div>
          </div>
          <div className="ctc-contact-form-wrapper">
            <div className="ctc-contact-form-heading">
              <h2>Send Us a Message</h2>
              <p>Fill out the form below and we'll get back to you shortly.</p>
            </div>

            <form
              className="ctc-contact-form"
              onSubmit={handleSubmit(onSubmit)}
            >
              <div className="ctc-contact-form-row">
                <div className="ctc-contact-field">
                  <label>Your Name *</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    {...register("name", {
                      required: "Name is required",
                      minLength: {
                        value: 3,
                        message: "Name must be at least 3 characters",
                      },
                      maxLength: {
                        value: 50,
                        message: "Name cannot exceed 50 characters",
                      },
                      pattern: {
                        value: /^[A-Za-z\s]+$/,
                        message: "Name should contain only letters",
                      },
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(
                          /[^A-Za-z\s]/g,
                          "",
                        );
                      },
                    })}
                  />
                  {errors.name && (
                    <p className="ctc-error">{errors.name.message}</p>
                  )}
                </div>

                <div className="ctc-contact-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Please enter a valid email address",
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="ctc-error">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="ctc-contact-form-row">
                <div className="ctc-contact-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    maxLength={10}
                    {...register("phone", {
                      required: "Phone number is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Phone number must be exactly 10 digits",
                      },
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                      },
                    })}
                  />
                  {errors.phone && (
                    <p className="ctc-error">{errors.phone.message}</p>
                  )}
                </div>

                <div className="ctc-contact-field">
                  <label>Subject *</label>
                  <input
                    type="text"
                    placeholder="Enter subject"
                    {...register("subject", {
                      required: "Subject is required",
                      minLength: {
                        value: 3,
                        message: "Subject must be at least 3 characters",
                      },
                      maxLength: {
                        value: 100,
                        message: "Subject cannot exceed 100 characters",
                      },
                    })}
                  />
                  {errors.subject && (
                    <p className="ctc-error">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div className="ctc-contact-field">
                <label>Your Message *</label>
                <textarea
                  rows="5"
                  placeholder="How can we help you?"
                  {...register("message", {
                    required: "Message is required",
                    minLength: {
                      value: 10,
                      message: "Message must be at least 10 characters",
                    },
                    maxLength: {
                      value: 1000,
                      message: "Message cannot exceed 1000 characters",
                    },
                  })}
                ></textarea>
                {errors.message && (
                  <p className="ctc-error">{errors.message.message}</p>
                )}
              </div>

              <button type="submit" className="ctc-contact-submit-btn">
                Send Message
                <MdArrowOutward />
              </button>

              <p className="ctc-contact-form-note">
                We respect your privacy. Your information is safe with us.
              </p>
            </form>
          </div>
        </div>
      </section>

      <Footer />

      {loading && (
        <div className="contact-loader">
          <div className="contact-inside">
            <div className="contact-loading"></div>
            <p>Please wait, submitting your request...</p>
          </div>
        </div>
      )}
    </>
  );
};

export default ContactUs;
