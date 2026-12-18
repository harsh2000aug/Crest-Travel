import React, { useEffect, useState } from "react";
import {
  isPossiblePhoneNumber,
  getExampleNumber,
  parsePhoneNumberFromString,
} from "libphonenumber-js";
import examples from "libphonenumber-js/examples.mobile.json";
import Header from "../../reuseable-components/Header";
import Footer from "../../reuseable-components/Footer";
import "./Checkout.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Country } from "country-state-city";
import stateDataUrl from "country-state-city/lib/assets/state.json?url";
import { toast } from "react-toastify";
import HeaderInner from "../../reuseable-components/HeaderInner";
import { FaEye, FaEyeSlash } from "react-icons/fa";

let stateDataRequest;
const loadStateData = () => {
  if (!stateDataRequest) {
    stateDataRequest = fetch(stateDataUrl)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load states");
        return response.json();
      })
      .then((states) => {
        if (!Array.isArray(states)) throw new Error("Invalid state data");
        return {
          getStatesOfCountry: (code) =>
            code
              ? states
                  .filter((state) => state.countryCode === code)
                  .sort((a, b) =>
                    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
                  )
              : [],
        };
      })
      .catch((error) => {
        stateDataRequest = null;
        throw error;
      });
  }
  return stateDataRequest;
};

const Checkout = () => {
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState("");
  const membership = location.state || {
    membershipId: "",
    membershipName: "",
    price: 0,
  };

  const {
    register,
    handleSubmit,
    watch,
    control,
    trigger,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  const selectedCountry = watch("country");
  const selectedPhoneCountry = watch("phoneCountry") || "US";
  const [stateLibrary, setStateLibrary] = useState(null);
  const [stateLoadError, setStateLoadError] = useState(false);
  const [stateLoadAttempt, setStateLoadAttempt] = useState(0);

  useEffect(() => {
    if (!selectedCountry || stateLibrary) return;
    let cancelled = false;
    setStateLoadError(false);
    loadStateData()
      .then((library) => {
        if (!cancelled) setStateLibrary(() => library);
      })
      .catch(() => {
        if (!cancelled) setStateLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCountry, stateLibrary, stateLoadAttempt]);

  const handleCheckout = async (formData) => {
    try {
      setLoading(true);

      const formattedDateOfBirth = formData.dateOfBirth
        ? formData.dateOfBirth.toISOString().split("T")[0]
        : "";

      const phoneCountry = Country.getCountryByCode(
        formData.phoneCountry || "IN",
      );

      const phoneCode = phoneCountry?.phonecode || "";

      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        phoneCode: `+${phoneCode}`,
        callingcode: `+${phoneCode}`,
        password: formData.password || "",
        gender: formData.gender,
        dateOfBirth: formattedDateOfBirth,
        country: formData.country,
        state: formData.state,
        city: formData.city,
        postalcode: formData.zipCode,
        address1: formData.address,
        address2: "",
        productId: Number(membership.membershipId),
      };

      console.log("Membership Order Payload:", payload);

      const response = await fetch(
        "https://backendcms.cresttravelclub.com/index.php?rest_route=%2Fcrest%2Fv1%2Fcreate-membership-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      console.log("Membership Order Response:", data);

      if (!response.ok) {
        throw new Error(data?.message || "Failed to create membership order");
      }

      const checkoutUrl = data?.checkoutUrl;
      const orderId = data?.orderId;
      const orderKey = data?.orderKey;

      console.log("Checkout URL:", checkoutUrl);
      console.log("Order ID:", orderId);
      console.log("Order Key:", orderKey);

      if (!checkoutUrl) {
        throw new Error("Checkout URL not received from server");
      }

      if (!orderId || !orderKey) {
        throw new Error("Order ID or Order Key not received from server");
      }

      // APPLY COUPON TO CREATED ORDER
      if (couponData?.success && couponData?.data?.couponCode) {
        const applyCouponResponse = await fetch(
          "https://backendcms.cresttravelclub.com/?rest_route=/crest-coupons/v1/apply-to-order",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              orderId: orderId,
              orderKey: orderKey,
              couponCode: couponData.data.couponCode,
            }),
          },
        );

        const applyCouponData = await applyCouponResponse.json();

        console.log("Apply Coupon To Order Response:", applyCouponData);

        if (!applyCouponResponse.ok || applyCouponData?.success === false) {
          throw new Error(
            applyCouponData?.message || "Failed to apply coupon to order",
          );
        }
      }

      // Save payment/order information before leaving your website
      localStorage.setItem("membershipOrderId", String(orderId));
      localStorage.setItem("membershipOrderKey", orderKey);

      // Optional: save the status URL as well
      if (data?.statusUrl) {
        localStorage.setItem("membershipStatusUrl", data.statusUrl);
      }

      // Redirect to WooCommerce payment page
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error("Membership Order Error:", error);

      toast.error(
        error?.message ||
          "Something went wrong while creating membership order.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    const email = watch("email");

    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    try {
      setCouponLoading(true);
      setCouponError("");
      setCouponData(null);

      const response = await fetch(
        "https://backendcms.cresttravelclub.com/?rest_route=/crest-coupons/v1/validate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: Number(membership.membershipId || 123),
            couponCode: couponCode.trim(),
            email: email,
          }),
        },
      );

      const data = await response.json();

      console.log("Coupon Validation Response:", data);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Invalid coupon code");
      }

      setCouponData(data);

      toast.success("Coupon applied successfully!");
    } catch (error) {
      console.error("Coupon Error:", error);
      setCouponError(error.message);
      toast.error(error.message);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setCouponData(null);
    setCouponError("");
    toast.info("Coupon removed successfully");
  };

  const getPhoneMaxLength = (countryCode) => {
    try {
      const example = getExampleNumber(countryCode, examples);

      if (example) {
        return example.nationalNumber.length;
      }

      return 15;
    } catch {
      return 15;
    }
  };

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, []);

  const isLoggedIn = !!localStorage.getItem("accessToken");

  return (
    <>
      {loading && (
        <div className="proceed-payment-overlay">
          <div className="proceed-payment-popup">
            <div className="proceed-payment-loader">
              <div className="proceed-payment-spinner"></div>
            </div>

            <div className="proceed-payment-content">
              <div className="proceed-payment-title">Proceeding to Payment</div>

              <div className="proceed-payment-message">
                Please wait while we securely redirect you to the payment page.
              </div>

              <div className="proceed-payment-dots">
                <div></div>
                <div></div>
                <div></div>
              </div>
            </div>
          </div>
        </div>
      )}
      <section className="itc-membership-page">
        {isLoggedIn ? <HeaderInner /> : <Header />}

        <div className="itc-container">
          <div className="itc-page-header">
            <h1>Become a member</h1>

            <p>
              Unlock exclusive travel deals, luxury stays, member-only rewards,
              and premium travel experiences.
            </p>
          </div>

          <div className="itc-membership-wrapper">
            <form id="membershipForm" onSubmit={handleSubmit(handleCheckout)}>
              <div className="itc-form-section">
                {/* ACCOUNT INFORMATION */}
                <div className="itc-card">
                  <h3>Account Information</h3>

                  <div className="itc-grid">
                    <div className="itc-input-group">
                      <label>First Name</label>

                      <input
                        type="text"
                        placeholder="John"
                        readOnly={isLoggedIn}
                        {...register("firstName", {
                          required: "First Name is required",
                        })}
                      />

                      {errors.firstName && <p>{errors.firstName.message}</p>}
                    </div>

                    <div className="itc-input-group">
                      <label>Last Name</label>

                      <input
                        type="text"
                        placeholder="Doe"
                        readOnly={isLoggedIn}
                        {...register("lastName", {
                          required: "Last Name is required",
                        })}
                      />

                      {errors.lastName && <p>{errors.lastName.message}</p>}
                    </div>
                  </div>

                  <div className="itc-grid">
                    {/* GENDER */}
                    <div className="itc-input-group">
                      <label>Gender</label>

                      <select
                        disabled={isLoggedIn}
                        {...register("gender", {
                          required: "Gender is required",
                          validate: (value) =>
                            ["Male", "Female", "Other"].includes(value) ||
                            "Please select a valid gender",
                        })}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>

                      {errors.gender && <p>{errors.gender.message}</p>}
                    </div>

                    {/* DATE OF BIRTH */}
                    <div className="itc-input-group">
                      <label>Date of Birth</label>

                      <Controller
                        name="dateOfBirth"
                        control={control}
                        rules={{
                          required: "Date of Birth is required",
                          validate: (value) => {
                            if (!value) return "Date of Birth is required";

                            const today = new Date();

                            let age = today.getFullYear() - value.getFullYear();
                            const monthDifference =
                              today.getMonth() - value.getMonth();

                            if (
                              monthDifference < 0 ||
                              (monthDifference === 0 &&
                                today.getDate() < value.getDate())
                            ) {
                              age--;
                            }

                            if (age < 18) {
                              return "You must be at least 18 years old";
                            }

                            return true;
                          },
                        }}
                        render={({ field }) => (
                          <DatePicker
                            selected={field.value}
                            onChange={(date) => field.onChange(date)}
                            onBlur={field.onBlur}
                            placeholderText="Select Date of Birth"
                            dateFormat="dd/MM/yyyy"
                            maxDate={new Date()}
                            showMonthDropdown
                            showYearDropdown
                            dropdownMode="select"
                            disabled={isLoggedIn}
                            className="itc-date-picker"
                          />
                        )}
                      />

                      {errors.dateOfBirth && (
                        <p>{errors.dateOfBirth.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="itc-input-group">
                    <label>Email Address</label>

                    <input
                      type="email"
                      placeholder="john@example.com"
                      readOnly={isLoggedIn}
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                          message: "Enter a valid email address",
                        },
                      })}
                    />

                    {errors.email && <p>{errors.email.message}</p>}
                  </div>

                  {!isLoggedIn && (
                    <div className="itc-input-group">
                      <label>Password</label>

                      <div className="itc-password-wrapper">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="John@123"
                          {...register("password", {
                            required: "Password is required",
                            pattern: {
                              value:
                                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/,
                              message:
                                "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character.",
                            },
                          })}
                        />

                        <button
                          type="button"
                          className="itc-password-toggle"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>

                      {errors.password && <p>{errors.password.message}</p>}
                    </div>
                  )}

                  <div className="itc-input-group">
                    <label>Phone Number</label>

                    <div className="phone-input-wrapper">
                      <select
                        disabled={isLoggedIn}
                        className="country-code"
                        defaultValue="IN"
                        {...register("phoneCountry")}
                      >
                        {Country.getAllCountries().map((country) => (
                          <option key={country.isoCode} value={country.isoCode}>
                            {country.flag} {country.name} (+{country.phonecode})
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        readOnly={isLoggedIn}
                        placeholder="Phone Number"
                        inputMode="numeric"
                        maxLength={getPhoneMaxLength(selectedPhoneCountry)}
                        {...register("phone", {
                          required: "Phone number is required",

                          validate: (value) => {
                            if (!value) return true;

                            if (!/^\d+$/.test(value)) {
                              return "Only digits are allowed";
                            }

                            if (
                              !isPossiblePhoneNumber(
                                value,
                                selectedPhoneCountry,
                              )
                            ) {
                              return "Please enter a valid phone number";
                            }

                            return true;
                          },

                          onChange: (e) => {
                            e.target.value = e.target.value
                              .replace(/\D/g, "")
                              .slice(
                                0,
                                getPhoneMaxLength(selectedPhoneCountry),
                              );
                          },
                        })}
                      />
                    </div>

                    {errors.phone && <p>{errors.phone.message}</p>}
                  </div>
                </div>

                {/* PROMO CODE */}
                <div className="itc-card">
                  <h3>Promo Code</h3>

                  <div className="itc-coupon-row">
                    <input
                      type="text"
                      placeholder="Enter Coupon Code"
                      value={couponCode}
                      disabled={couponData?.success}
                      onChange={(e) => {
                        setCouponCode(e.target.value);
                        setCouponError("");
                      }}
                    />

                    <button
                      type="button"
                      className={
                        couponData?.success
                          ? "itc-coupon-remove-btn"
                          : "itc-coupon-apply-btn"
                      }
                      onClick={
                        couponData?.success
                          ? handleRemoveCoupon
                          : handleApplyCoupon
                      }
                      disabled={couponLoading}
                    >
                      {couponLoading
                        ? "Applying..."
                        : couponData?.success
                          ? "Remove"
                          : "Apply"}
                    </button>
                  </div>

                  {couponError && <p className="itc-error">{couponError}</p>}

                  {couponData?.success && (
                    <p className="coupon-success">
                      Coupon {couponCode} applied successfully!
                    </p>
                  )}
                </div>

                {/* BILLING ADDRESS */}
                <div className="itc-card">
                  <h3>Billing Address</h3>

                  <div className="itc-input-group">
                    <label>Address</label>

                    <input
                      type="text"
                      placeholder="Street Address"
                      {...register("address", {
                        required: "Address is required",
                      })}
                    />

                    {errors.address && <p>{errors.address.message}</p>}
                  </div>

                  <div className="itc-grid">
                    <div className="itc-input-group">
                      <label>City</label>

                      <input
                        type="text"
                        placeholder="City"
                        {...register("city", {
                          required: "City is required",
                        })}
                      />

                      {errors.city && <p>{errors.city.message}</p>}
                    </div>

                    <div className="itc-input-group">
                      <label>Zip Code</label>

                      <input
                        type="text"
                        maxLength={8}
                        placeholder="Zip Code"
                        inputMode="numeric"
                        {...register("zipCode", {
                          required: "Zip Code is required",
                          onChange: (e) => {
                            e.target.value = e.target.value.replace(
                              /[^0-9]/g,
                              "",
                            );
                          },
                        })}
                      />

                      {errors.zipCode && <p>{errors.zipCode.message}</p>}
                    </div>
                  </div>

                  <div className="itc-grid">
                    <div className="itc-input-group">
                      <label>Country</label>

                      <select
                        onFocus={() => {
                          void loadStateData().catch(() => {});
                        }}
                        {...register("country", {
                          required: "Country is required",
                        })}
                      >
                        <option value="">Select Country</option>

                        {Country.getAllCountries().map((country) => (
                          <option key={country.isoCode} value={country.isoCode}>
                            {country.name}
                          </option>
                        ))}
                      </select>

                      {errors.country && <p>{errors.country.message}</p>}
                    </div>

                    <div className="itc-input-group">
                      <label>State</label>

                      <select
                        {...register("state", {
                          required: "State is required",
                        })}
                        disabled={!selectedCountry || !stateLibrary}
                      >
                        <option value="">
                          {selectedCountry && !stateLibrary && !stateLoadError
                            ? "Loading states..."
                            : "Select State"}
                        </option>

                        {selectedCountry &&
                          (
                            stateLibrary?.getStatesOfCountry(selectedCountry) ||
                            []
                          ).map((state) => (
                            <option key={state.isoCode} value={state.name}>
                              {state.name}
                            </option>
                          ))}
                      </select>

                      {stateLoadError && selectedCountry && (
                        <p role="alert">
                          Unable to load states.{" "}
                          <button
                            type="button"
                            onClick={() =>
                              setStateLoadAttempt((attempt) => attempt + 1)
                            }
                          >
                            Retry
                          </button>
                        </p>
                      )}
                      {errors.state && <p>{errors.state.message}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </form>

            {/* SUMMARY */}

            <div className="itc-summary-section">
              <div className="itc-summary-card">
                <h2>{membership.membershipName}</h2>

                <div className="itc-price">
                  <span>
                    $
                    {couponData?.success
                      ? Number(couponData.data.total).toFixed(2)
                      : Number(membership.price).toFixed(2)}
                  </span>
                  /month
                  {couponData?.success && (
                    <span className="itc-original-price">
                      ${Number(couponData.data.subtotal).toFixed(2)}
                    </span>
                  )}
                </div>

                {couponData?.success && (
                  <div className="itc-coupon-summary">
                    <div className="itc-coupon-applied">
                      <span>Coupon Applied</span>
                      <strong>{couponData.data.couponCode}</strong>
                    </div>

                    <div className="itc-coupon-price-row">
                      <span>Subtotal</span>
                      <span>
                        ${Number(couponData.data.subtotal).toFixed(2)}
                      </span>
                    </div>

                    <div className="itc-coupon-price-row discount">
                      <span>Discount</span>
                      <span>
                        -${Number(couponData.data.discount).toFixed(2)}
                      </span>
                    </div>

                    {/* <div className="itc-coupon-price-row total">
                      <strong>Total</strong>
                      <strong>
                        ${Number(couponData.data.total).toFixed(2)}
                      </strong>
                    </div> */}
                  </div>
                )}

                <div className="itc-summary-terms">
                  <label className="itc-checkbox">
                    <input
                      type="checkbox"
                      {...register("acceptTerms", {
                        required:
                          "Please accept the Terms & Conditions and Privacy Policy.",
                      })}
                    />

                    <span>
                      I agree to the{" "}
                      <Link to="/terms-and-conditions" target="_blank">
                        Terms & Conditions
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy-policy" target="_blank">
                        Privacy Policy
                      </Link>
                    </span>
                  </label>

                  {errors.acceptTerms && (
                    <p className="itc-error">{errors.acceptTerms.message}</p>
                  )}

                  <label className="itc-checkbox">
                    <input
                      type="checkbox"
                      {...register("acceptRefundPolicy", {
                        required: "Please accept the Refund Policy.",
                      })}
                    />

                    <span>
                      I agree to the{" "}
                      <Link
                        to="/refund-and-cancellation-policies"
                        target="_blank"
                      >
                        Refund & Cancellation Policy
                      </Link>
                    </span>
                  </label>

                  {errors.acceptRefundPolicy && (
                    <p className="itc-error">
                      {errors.acceptRefundPolicy.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  form="membershipForm"
                  className="itc-join-btn"
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Proceed to checkout"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default Checkout;
