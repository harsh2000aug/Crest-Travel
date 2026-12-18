import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import HeaderInner from "../../../reuseable-components/HeaderInner";
import Footer from "../../../reuseable-components/Footer";
import HotelLoader from "../../../reuseable-components/HotelLoader/HotelLoader";

import { Country } from "country-state-city";
import stateDataUrl from "country-state-city/lib/assets/state.json?url";
import { countryCodes } from "../../../../countryCodes";

import {
  FaCalendarAlt,
  FaUserFriends,
  FaHotel,
  FaChevronUp,
  FaChevronDown,
  FaMoneyBillWave,
} from "react-icons/fa";

import {
  hotelBooking,
  hotelPriceCheck,
  payNow,
} from "../../../store/Services/AllApi";

import { useFieldArray, useForm } from "react-hook-form";
import { useAtomValue } from "jotai";

import {
  AdultCountToStore,
  ChildCountToStore,
  TotalRooms,
} from "../../../atoms/userAtom";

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

const Hotel = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const hotelId = searchParams.get("hotelId") || "";

  const token =
    searchParams.get("token") || localStorage.getItem("hotelToken") || "";

  const hotelName = searchParams.get("hotelName") || "";

  const correlationId = searchParams.get("correlationId") || "";

  const recommendationId =
    searchParams.get("recommendationIdFinal") ||
    searchParams.get("recommendationId") ||
    "";

  const checkIn = searchParams.get("checkIn") || "";

  const checkOut = searchParams.get("checkOut") || "";

  const roomId = searchParams.get("roomId") || "";

  const roomName = searchParams.get("roomName") || "";

  const boardBasis = searchParams.get("boardBasis") || "";

  const rateid = searchParams.get("rateid") || "";

  const publishedRate = Number(searchParams.get("publishedRate")) || 0;

  const ourprice_before_credit =
    Number(searchParams.get("ourprice_before_credit")) || 0;

  const show_saving_before_credit =
    Number(searchParams.get("show_saving_before_credit")) || 0;

  const heroImageMain = searchParams.get("heroUrl");

  const credit = Number(searchParams.get("credit")) || 0;
  const roomCoins = Number(localStorage.getItem("roomCoins")) || 0;

  useEffect(() => {
    if (correlationId) {
      localStorage.setItem("correlationId", correlationId);
    }
  }, [correlationId]);

  let rooms = [];

  try {
    const roomsParam = searchParams.get("rooms");

    if (roomsParam) {
      const parsedRooms = JSON.parse(roomsParam);

      if (Array.isArray(parsedRooms)) {
        rooms = parsedRooms;
      } else if (parsedRooms && typeof parsedRooms === "object") {
        rooms = [parsedRooms];
      }
    }
  } catch (error) {
    console.error("Invalid rooms data:", error);

    rooms = [];
  }

  const selectedRoom = rooms?.[0] || {};

  let childAges = [];

  try {
    childAges = JSON.parse(searchParams.get("childAges") || "[]");
  } catch (error) {
    childAges = [];
  }

  const [hotelLoader, setHotelLoader] = useState(false);
  const [hotelImages, setHotelImages] = useState({});
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [showFailurePopup, setShowFailurePopup] = useState(false);
  const [showBookingErrorPopup, setShowBookingErrorPopup] = useState(false);
  const [showApiFailPopup, setShowApiFailPopup] = useState(false);
  const [apiFailMessage, setApiFailMessage] = useState("");
  const [bookingErrorMessage, setBookingErrorMessage] = useState("");
  const [bookingCompleted, setBookingCompleted] = useState(false);
  const [cancellationPolicy, setCancellationPolicy] = useState([]);
  const [showCancellationPolicy, setShowCancellationPolicy] = useState(false);
  const [roomPolicy, setRoomPolicy] = useState([]);
  const [showRoomPolicy, setShowRoomPolicy] = useState(false);
  const [allGuestsInfoRequired, setAllGuestsInfoRequired] = useState(false);
  const [priceCheckResult, setPriceCheckResult] = useState([]);
  const [creditInput, setCreditInput] = useState("");
  const [appliedCredit, setAppliedCredit] = useState(0);
  const [loading, setLoading] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState("");
  const [leadGuest, setLeadGuest] = useState({
    title: "Mr",
    firstName: "",
    lastName: "",
    age: "",
    email: "",
    countryCode: "+91",
    phone: "",
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      title: "Mr",
      firstName: "",
      lastName: "",
      age: "",
      gender: "",
      email: "",
      countryCode: "+91",
      phone: "",
      country: "",
      state: "",
      city: "",
      address1: "",
      address2: "",
      zipCode: "",
      cardNumber: "",
      cardHolder: "",
      expiryDate: "",
      cvv: "",
      travellers: [],
    },
  });

  const {
    fields: travellerFields,
    append: appendTraveller,
    remove: removeTraveller,
  } = useFieldArray({
    control,
    name: "travellers",
  });

  const selectedCountry = watch("country");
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

  const encodeBase64 = (value) => {
    return btoa(String(value || ""));
  };

  const getCardType = (cardNumber) => {
    const number = String(cardNumber || "").replace(/\s/g, "");

    if (/^4/.test(number)) {
      return "VI";
    }

    if (/^(5[1-5]|2[2-7])/.test(number)) {
      return "MC";
    }

    if (/^3[47]/.test(number)) {
      return "AX";
    }

    if (/^6(?:011|5)/.test(number)) {
      return "DI";
    }

    return "";
  };

  const roomCountToStore = useAtomValue(TotalRooms);

  const totalNumberofRooms =
    localStorage.getItem("roomCountToStore") || roomCountToStore;

  const adultFinalCount = useAtomValue(AdultCountToStore);

  const childFinalCount = useAtomValue(ChildCountToStore);

  const totalAdults =
    localStorage.getItem("adultCountToStore") || adultFinalCount;

  const totalChildren =
    localStorage.getItem("childCountToStore") || childFinalCount;

  const handleBookingHotel = async (itemId, data) => {
    try {
      console.log("BOOKING WITH PAYNOW ITEM ID:", itemId);

      if (!itemId) {
        throw new Error("PayNow itemid is missing");
      }

      const guests = [
        {
          age: Number(data.age) || 0,

          email: data.email || "",

          title: leadGuest.title?.toUpperCase() || "MR",

          type: Number(data.age) >= 18 ? "ADULT" : "CHILD",

          lastName: data.lastName || "",

          firstName: data.firstName || "",
        },

        ...(data.travellers || []).map((traveller) => ({
          age: Number(traveller.age) || 0,

          email: data.email || "",

          title: traveller.title?.toUpperCase() || "MR",

          type: Number(traveller.age) >= 18 ? "ADULT" : "CHILD",

          lastName: traveller.lastName || "",

          firstName: traveller.firstName || "",
        })),
      ];

      const bookingPayload = {
        orderNumber: itemId,

        hotelId: hotelId,

        ourprice: finalHotelPrice,

        paymentRemaining: finalHotelPrice,

        roomcoins: appliedCredit,

        rooms: [
          {
            roomId: selectedRoom?.roomId || roomId,

            rateId: localStorage.getItem("rateid") || rateid,

            guests,
          },
        ],

        billing: {
          type: Number(data.age) >= 18 ? "ADULT" : "CHILD",

          title: leadGuest.title?.toUpperCase() || "MR",

          firstName: data.firstName || "",

          lastName: data.lastName || "",

          age: Number(data.age) || 0,

          line1: data.address1 || "",

          line2: data.address2 || "",

          postalCode: data.zipCode || "",

          phone: data.phone || "",

          email: data.email || "",

          city: {
            code: data.city || "",

            name: data.city || "",
          },

          state: {
            code: data.state || "",

            name: data.state || "",
          },

          country: {
            name:
              Country.getCountryByCode(data.country)?.name ||
              data.country ||
              "",

            code: data.country || "",
          },
        },

        identity: {
          number: encodeBase64(
            String(data.cardNumber || "").replace(/\s/g, ""),
          ),

          name: encodeBase64(data.cardHolder || ""),

          code: encodeBase64(data.cvv || ""),

          type: getCardType(String(data.cardNumber || "").replace(/\s/g, "")),

          em: encodeBase64(String(data.expiryDate || "").split("/")[0] || ""),

          ey: encodeBase64(String(data.expiryDate || "").split("/")[1] || ""),

          line1: data.address1 || "",

          line2: data.address2 || "",

          city: {
            name: data.city || "",

            code: data.city || "",
          },

          state: {
            name: data.state || "",

            code: data.state || "",
          },

          country: {
            name:
              Country.getCountryByCode(data.country)?.name ||
              data.country ||
              "",

            code: data.country || "",
          },

          postalCode: data.zipCode || "",

          phone: data.phone || "",

          email: data.email || "",
        },
      };

      const bookingResponse = await hotelBooking({
        body: bookingPayload,
      });

      return bookingResponse;
    } catch (error) {
      console.error("HOTEL BOOKING ERROR:", error);

      throw error;
    }
  };

  const onSubmit = async (data) => {
    try {
      setHotelLoader(true);

      const cardNumber = String(data.cardNumber || "").replace(/\s/g, "");

      const expiryParts = String(data.expiryDate || "").split("/");

      const expiryMonth = expiryParts[0] || "";
      const expiryYear = expiryParts[1] || "";

      const paymentPayload = {
        hotelId: hotelId,
        correlationId,
        paymentRemaining: finalHotelPrice,
        roomcoins: appliedCredit,
        recommendationId: recommendationId,
        token: token,
        start_date: checkIn,
        end_date: checkOut,
        success: `${window.location.origin}/hotel-payment?payment=success`,
        fail: `${window.location.origin}/hotel-payment?payment=failed`,
        mode: "CARD",
        identity: {
          number: encodeBase64(cardNumber),
          name: data.cardHolder || "",
          code: encodeBase64(data.cvv),
          type: getCardType(cardNumber),
          em: encodeBase64(expiryMonth),
          ey: encodeBase64(expiryYear),
          line1: data.address1 || "",
          line2: data.address2 || "",
          country: data.country || "",
          postalcode: data.zipCode || "",
          email: data.email || "",
          phone: `${leadGuest.countryCode || "+91"}${data.phone || ""}`,
          city: data.city || "",
          state: data.state || "",
        },
      };

      const paymentRes = await payNow({
        body: paymentPayload,
      });

      const paymentSuccess = paymentRes?.success === true;
      const requiresAction = paymentRes?.requiresAction === true;

      // Get itemId from response
      const itemId = paymentRes?.itemId || paymentRes?.data?.itemid;

      // IMPORTANT: redirectUrl is directly in the API response
      const paymentUrl =
        paymentRes?.redirectUrl ||
        paymentRes?.data?.redirectUrl ||
        paymentRes?.data?.url;

      const action3ds = paymentRes?.data?.action3ds === true;

      console.log("PAYNOW RESPONSE:", paymentRes);
      console.log("3DS REDIRECT URL:", paymentUrl);

      if (!paymentSuccess) {
        console.error("PAYMENT FAILED:", paymentRes);

        setHotelLoader(false);

        setBookingErrorMessage(
          paymentRes?.message || "Your booking could not be completed.",
        );

        setShowBookingErrorPopup(true);

        return;
      }

      // if (!paymentRes?.success) {
      //   setHotelLoader(false);
      //   setApiFailMessage(
      //     paymentRes?.message || "Unable to process payment. Please try again.",
      //   );
      //   setShowApiFailPopup(true);

      //   return;
      // }

      if (!itemId) {
        console.error("itemId not received from PayNow:", paymentRes);

        setHotelLoader(false);

        setBookingErrorMessage(
          paymentRes?.message || "Your booking could not be completed.",
        );

        setShowBookingErrorPopup(true);

        return;
      }

      if (requiresAction === true || action3ds === true) {
        if (!paymentUrl) {
          console.error("3DS required but redirectUrl is missing:", paymentRes);

          setHotelLoader(false);

          setBookingErrorMessage(
            paymentRes?.message || "Unable to continue with payment.",
          );

          setShowBookingErrorPopup(true);

          return;
        }

        // Save data before leaving the current page
        localStorage.setItem("hotelPaymentItemId", itemId);
        localStorage.setItem("hotelPaymentFormData", JSON.stringify(data));
        localStorage.setItem(
          "hotelPaymentLeadGuest",
          JSON.stringify(leadGuest),
        );

        console.log("Redirecting to 3DS:", paymentUrl);

        // Redirect user to 3D Secure authentication page
        localStorage.setItem(
          "hotelPaymentBookingInfo",
          JSON.stringify({
            hotelId,
            roomId: selectedRoom?.roomId || roomId,
            rateid: localStorage.getItem("rateid") || rateid,
            appliedCredit: appliedCredit,
            paymentRemaining: finalHotelPrice,
            correlationId,
            recommendationId,
            checkIn,
            checkOut,
            token,
          }),
        );
        // Stop loader before redirect
        setHotelLoader(false);

        window.location.href = paymentUrl;

        return;
      }

      // Normal payment - no 3DS required
      const bookingResponse = await handleBookingHotel(itemId, data);

      console.log("HOTEL BOOKING RESPONSE:", bookingResponse);

      if (bookingResponse?.success === false) {
        setHotelLoader(false);

        setBookingErrorMessage(
          bookingResponse?.message || "Your booking could not be completed.",
        );

        setShowBookingErrorPopup(true);

        return;
      }

      // Get booking ID from response
      const bookingId =
        bookingResponse?.bookingId || bookingResponse?.data?.bookingId;

      if (!bookingId) {
        setHotelLoader(false);

        setBookingErrorMessage(
          "Booking confirmed but booking ID was not received.",
        );

        setShowBookingErrorPopup(true);

        return;
      }

      setConfirmedBookingId(bookingId);

      setHotelLoader(false);

      setBookingCompleted(true);

      localStorage.removeItem("hotelPaymentItemId");
      localStorage.removeItem("hotelPaymentFormData");
      localStorage.removeItem("hotelPaymentLeadGuest");
      localStorage.removeItem("hotelPaymentBookingInfo");
    } catch (error) {
      console.error("PAYNOW / BOOKING ERROR:", error);

      setHotelLoader(false);

      setBookingErrorMessage(
        error?.response?.data?.message ||
        error?.message ||
        "Your booking could not be completed.",
      );

      setShowBookingErrorPopup(true);
    }
  };

  useEffect(() => {
    if (!bookingCompleted || !confirmedBookingId) return;

    const timer = setTimeout(() => {
      navigate(
        `/hotel-booking-details?bookingId=${encodeURIComponent(confirmedBookingId)}`,
      );
    }, 5000);

    return () => clearTimeout(timer);
  }, [bookingCompleted, confirmedBookingId, navigate]);

  useEffect(() => {
    if (!allGuestsInfoRequired) {
      return;
    }

    const totalGuests = Number(totalAdults || 0) + Number(totalChildren || 0);

    const requiredTravellers = Math.max(totalGuests - 1, 0);

    if (travellerFields.length < requiredTravellers) {
      const travellersToAdd = requiredTravellers - travellerFields.length;

      for (let i = 0; i < travellersToAdd; i++) {
        appendTraveller({
          title: "Mr",
          firstName: "",
          lastName: "",
          age: "",
          gender: "",
        });
      }
    }
  }, [
    allGuestsInfoRequired,
    totalAdults,
    totalChildren,
    travellerFields.length,
    appendTraveller,
  ]);

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");

    if (!paymentStatus) {
      return;
    }

    if (paymentStatus === "failed") {
      setBookingErrorMessage(
        "Your payment could not be completed. Please try again.",
      );

      setShowBookingErrorPopup(true);

      return;
    }

    if (paymentStatus === "success") {
      const processSuccessfulPayment = async () => {
        try {
          setHotelLoader(true);

          const itemId = localStorage.getItem("hotelPaymentItemId");

          const savedFormData = localStorage.getItem("hotelPaymentFormData");

          const savedLeadGuest = localStorage.getItem("hotelPaymentLeadGuest");

          if (!itemId || !savedFormData) {
            console.error("Payment success data missing", {
              itemId,
              savedFormData,
            });

            setHotelLoader(false);

            setShowFailurePopup(true);

            return;
          }

          const bookingData = JSON.parse(savedFormData);

          if (savedLeadGuest) {
            try {
              setLeadGuest(JSON.parse(savedLeadGuest));
            } catch (error) {
              console.error("Unable to restore lead guest:", error);
            }
          }

          let restoredLeadGuest = leadGuest;

          if (savedLeadGuest) {
            try {
              restoredLeadGuest = JSON.parse(savedLeadGuest);
            } catch (error) {
              console.error(error);
            }
          }

          const guests = [
            {
              age: Number(bookingData.age) || 0,

              email: bookingData.email || "",

              title: restoredLeadGuest?.title?.toUpperCase() || "MR",

              type: Number(bookingData.age) >= 18 ? "ADULT" : "CHILD",

              lastName: bookingData.lastName || "",

              firstName: bookingData.firstName || "",
            },

            ...(bookingData.travellers || []).map((traveller) => ({
              age: Number(traveller.age) || 0,

              email: bookingData.email || "",

              title: traveller.title?.toUpperCase() || "MR",

              type: Number(traveller.age) >= 18 ? "ADULT" : "CHILD",

              lastName: traveller.lastName || "",

              firstName: traveller.firstName || "",
            })),
          ];

          const bookingPayload = {
            orderNumber: itemId,

            hotelId: hotelId,

            ourprice: ourprice_before_credit,

            rooms: [
              {
                roomId: selectedRoom?.roomId || roomId,

                rateId: localStorage.getItem("rateid") || rateid,

                guests,
              },
            ],

            billing: {
              type: Number(bookingData.age) >= 18 ? "ADULT" : "CHILD",

              title: restoredLeadGuest?.title?.toUpperCase() || "MR",

              firstName: bookingData.firstName || "",

              lastName: bookingData.lastName || "",

              age: Number(bookingData.age) || 0,

              line1: bookingData.address1 || "",

              line2: bookingData.address2 || "",

              postalCode: bookingData.zipCode || "",

              phone: bookingData.phone || "",

              email: bookingData.email || "",

              city: {
                code: bookingData.city || "",

                name: bookingData.city || "",
              },

              state: {
                code: bookingData.state || "",

                name: bookingData.state || "",
              },

              country: {
                name:
                  Country.getCountryByCode(bookingData.country)?.name ||
                  bookingData.country ||
                  "",

                code: bookingData.country || "",
              },
            },

            identity: {
              number: encodeBase64(
                String(bookingData.cardNumber || "").replace(/\s/g, ""),
              ),

              name: encodeBase64(bookingData.cardHolder || ""),

              code: encodeBase64(bookingData.cvv || ""),

              type: getCardType(
                String(bookingData.cardNumber || "").replace(/\s/g, ""),
              ),

              em: encodeBase64(
                String(bookingData.expiryDate || "").split("/")[0] || "",
              ),

              ey: encodeBase64(
                String(bookingData.expiryDate || "").split("/")[1] || "",
              ),

              line1: bookingData.address1 || "",

              line2: bookingData.address2 || "",

              city: {
                name: bookingData.city || "",

                code: bookingData.city || "",
              },

              state: {
                name: bookingData.state || "",

                code: bookingData.state || "",
              },

              country: {
                name:
                  Country.getCountryByCode(bookingData.country)?.name ||
                  bookingData.country ||
                  "",

                code: bookingData.country || "",
              },

              postalCode: bookingData.zipCode || "",

              phone: bookingData.phone || "",

              email: bookingData.email || "",
            },
          };

          console.log(
            "BOOKING AFTER PAYMENT:",
            JSON.stringify(bookingPayload, null, 2),
          );

          const bookingResponse = await hotelBooking({
            body: bookingPayload,
          });

          console.log("BOOKING AFTER PAYMENT RESPONSE:", bookingResponse);

          if (bookingResponse?.success === false) {
            console.error("BOOKING AFTER PAYMENT FAILED:", bookingResponse);

            setHotelLoader(false);

            setBookingErrorMessage(
              bookingResponse?.message ||
              "Your booking could not be completed.",
            );

            setShowBookingErrorPopup(true);

            return;
          }

          localStorage.removeItem("hotelPaymentItemId");
          localStorage.removeItem("hotelPaymentFormData");
          localStorage.removeItem("hotelPaymentLeadGuest");
          localStorage.removeItem("hotelPaymentBookingInfo");

          setHotelLoader(false);

          const bookingId =
            bookingResponse?.bookingId || bookingResponse?.data?.bookingId;

          if (bookingId) {
            navigate(
              `/hotel-booking-details?bookingId=${encodeURIComponent(bookingId)}`,
            );
            return;
          }

          setBookingErrorMessage(
            "Booking confirmed but booking ID was not received.",
          );
          setShowBookingErrorPopup(true);
        } catch (error) {
          console.error("BOOKING AFTER PAYMENT ERROR:", error);

          setBookingErrorMessage(
            error?.response?.data?.message ||
            error?.message ||
            "Your booking could not be completed.",
          );

          setShowBookingErrorPopup(true);
        } finally {
          setHotelLoader(false);
        }
      };

      processSuccessfulPayment();
    }
  }, []);


  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");

    if (value.length > 2) {
      value = value.substring(0, 2) + "/" + value.substring(2, 4);
    }

    e.target.value = value;

    setValue("expiryDate", value, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };


  useEffect(() => {
    try {
      const storedPolicy = sessionStorage.getItem("cancellationPolicy");

      if (storedPolicy) {
        const parsedPolicy = JSON.parse(storedPolicy);

        setCancellationPolicy(Array.isArray(parsedPolicy) ? parsedPolicy : []);
      }
    } catch (error) {
      console.error("Error parsing cancellation policy:", error);
      setCancellationPolicy([]);
    }
  }, []);

  useEffect(() => {
    try {
      const storedRoomPolicy = sessionStorage.getItem("roomPolicy");

      if (storedRoomPolicy) {
        const parsedRoomPolicy = JSON.parse(storedRoomPolicy);

        setRoomPolicy(Array.isArray(parsedRoomPolicy) ? parsedRoomPolicy : []);
      } else {
        setRoomPolicy([]);
      }
    } catch (error) {
      console.error("Error parsing room policy:", error);
      setRoomPolicy([]);
    }
  }, []);

  useEffect(() => {
    const fetchPriceCheck = async () => {
      setLoading(true);
      try {
        const res = await hotelPriceCheck({
          body: {
            hotelId,
            recommendationId,
            token,
            correlationId,
          },
        });

        setPriceCheckResult(res?.data?.pricecheck?.result);

        console.log("Price Check Response:", res);

        const priceCheckResult = res?.data?.pricecheck?.result;

        const rate = priceCheckResult?.rate?.[0];

        const guestsRequired = rate?.allGuestsInfoRequired;

        console.log("allGuestsInfoRequired:", guestsRequired);

        setAllGuestsInfoRequired(guestsRequired === true);
      } catch (error) {
        console.error("Error fetching price check:", error);
        setAllGuestsInfoRequired(false);
      } finally {
        setLoading(false);
      }
    };

    if (hotelId && recommendationId && token && correlationId) {
      fetchPriceCheck();
    }
  }, [hotelId, recommendationId, token, correlationId]);

  const removeHtmlTags = (html = "") => {
    if (!html) return "";

    let text = String(html);

    const decoder = document.createElement("textarea");
    decoder.innerHTML = text;
    text = decoder.value;

    text = text
      .replace(/<li[^>]*>/gi, "\n• ")
      .replace(/<\/li>/gi, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<p[^>]*>/gi, "")
      .replace(/<\/p>/gi, "\n")
      .replace(/<ul[^>]*>/gi, "")
      .replace(/<\/ul>/gi, "\n")
      .replace(/<ol[^>]*>/gi, "")
      .replace(/<\/ol>/gi, "\n");

    text = text.replace(/<[^>]*>/g, "");

    decoder.innerHTML = text;
    text = decoder.value;

    return text
      .replace(/[ \t]+/g, " ")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/\n{2,}/g, "\n")
      .trim();
  };

  const roomCredit = Number(credit) || 0;

  const maxUsableCredit = Math.min(roomCredit, roomCoins);

  const finalHotelPrice = Math.max(ourprice_before_credit - appliedCredit, 0);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
    });
  }, []);

  return (
    <>
      {hotelLoader && (
        <div className="simple-hotel-loader">
          <div className="simple-hotel-loader__box">
            <div className="simple-hotel-loader__icon-wrap">
              <div className="simple-hotel-loader__icon">
                <div className="simple-hotel-loader__roof"></div>

                <div className="simple-hotel-loader__building">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div className="simple-hotel-loader__door"></div>
              </div>

              <div className="simple-hotel-loader__circle"></div>
            </div>

            <h2 className="simple-hotel-loader__title">Almost There!</h2>

            <p className="simple-hotel-loader__text">
              We’re confirming your payment and finalizing your booking.
            </p>

            <div className="simple-hotel-loader__loading">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="simple-hotel-loader__line">
              <div className="simple-hotel-loader__line-fill"></div>
            </div>
          </div>
        </div>
      )}

      {loading && <HotelLoader />}

      <HeaderInner />

      {showSuccessPopup && (
        <div className="payment-success-overlay">
          <div className="payment-success-popup">
            <div className="payment-success-check">✓</div>

            <p className="payment-success-message">Hooray! Sit back, relax,</p>

            <p className="payment-success-redirect">
              Please wait while we are redirecting you to secure payment.
            </p>

            <div className="payment-countdown">{countdown}</div>

            <div className="payment-loader">
              <div className="payment-loader-fill"></div>
            </div>
          </div>
        </div>
      )}

      {showFailurePopup && (
        <div className="payment-failure-overlay">
          <div className="payment-failure-popup">
            <div className="payment-failure-icon">✕</div>

            <h2>Contact Us</h2>

            <p></p>

            <button onClick={() => setShowFailurePopup(false)}>
              Try Again
            </button>
          </div>
        </div>
      )}

      {bookingCompleted && (
        <div className="payment-success-overlay">
          <div className="payment-success-popup">
            <div className="payment-success-check">✓</div>

            <h2>Booking Confirmed</h2>

            <p className="payment-success-message">
              Your hotel booking has been confirmed successfully.
            </p>

            <p className="payment-success-redirect">
              Redirecting to home in 5 seconds...
            </p>

            <div className="payment-countdown">5</div>

            <div className="payment-loader">
              <div className="payment-loader-fill"></div>
            </div>
          </div>
        </div>
      )}

      <section className="hotel-booking-page">
        <div className="container">
          <div className="hotel-booking-wrapper">
            <div className="hotel-booking-left">
              <h2 className="booking-page-title">Enter Traveller Details</h2>

              <div className="traveller-form-wrapper">
                <div className="traveller-card">
                  <div className="traveller-card-header lead-guest-header-custom">
                    <h3>Lead Guest</h3>
                  </div>
                  <form>
                    <div className="traveller-form-grid">
                      {/* TITLE */}

                      <div className="form-group small-field">
                        <label>Title</label>

                        <select
                          className="booking-input"
                          value={leadGuest.title}
                          onChange={(e) =>
                            setLeadGuest({
                              ...leadGuest,
                              title: e.target.value,
                            })
                          }
                        >
                          <option>Mr</option>

                          <option>Mrs</option>

                          <option>Ms</option>

                          <option>Miss</option>
                        </select>
                      </div>

                      {/* FIRST NAME */}

                      <div className="form-group">
                        <label>
                          First Name <sup>*</sup>
                        </label>

                        <input
                          type="text"
                          className="booking-input"
                          placeholder="First Name"
                          {...register("firstName", {
                            required: "First name is required",
                            pattern: {
                              value: /^[A-Za-z\s]+$/,
                              message: "Only letters and spaces are allowed",
                            },
                          })}
                          onChange={(e) => {
                            e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, "");
                          }}
                        />

                        {errors.firstName && (
                          <p className="booking-error">
                            {errors.firstName.message}
                          </p>
                        )}
                      </div>

                      {/* LAST NAME */}

                      <div className="form-group">
                        <label>
                          Last Name <sup>*</sup>
                        </label>

                        <input
                          type="text"
                          className="booking-input"
                          placeholder="Last Name"
                          {...register("lastName", {
                            required: "Last name is required",
                            pattern: {
                              value: /^[A-Za-z\s]+$/,
                              message: "Only letters and spaces are allowed",
                            },
                          })}
                          onChange={(e) => {
                            e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, "");
                          }}
                        />

                        {errors.lastName && (
                          <p className="booking-error">
                            {errors.lastName.message}
                          </p>
                        )}
                      </div>

                      {/* AGE */}

                      <div className="form-group small-field">
                        <label>
                          Age <sup>*</sup>
                        </label>

                        <input
                          type="number"
                          className="booking-input"
                          placeholder="Age"
                          {...register("age", {
                            required: "Age is required",

                            min: {
                              value: 1,
                              message: "Invalid age",
                            },
                          })}
                        />

                        {errors.age && (
                          <p className="booking-error">{errors.age.message}</p>
                        )}
                      </div>

                      {/* GENDER */}

                      <div className="form-group small-field">
                        <label>
                          Gender <sup>*</sup>
                        </label>

                        <select
                          className="booking-input"
                          {...register("gender", {
                            required: "Gender is required",
                          })}
                        >
                          <option value="">Select Gender</option>

                          <option value="MALE">Male</option>

                          <option value="FEMALE">Female</option>

                          <option value="OTHER">Other</option>
                        </select>

                        {errors.gender && (
                          <p className="booking-error">
                            {errors.gender.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </form>
                  {!allGuestsInfoRequired &&
                    travellerFields.length <
                    Math.max(
                      Number(totalAdults || 0) +
                      Number(totalChildren || 0) -
                      1,
                      0,
                    ) && (
                      <button
                        type="button"
                        className="add-traveller-btn"
                        onClick={() =>
                          appendTraveller({
                            title: "Mr",
                            firstName: "",
                            lastName: "",
                            age: "",
                            gender: "",
                          })
                        }
                      >
                        + Add Traveller
                      </button>
                    )}
                </div>
                {/* =================================================
                    ADDITIONAL TRAVELLERS
                ================================================= */}
                {travellerFields.map((traveller, index) => (
                  <div
                    className="traveller-card added-traveller-card-custom"
                    key={traveller.id}
                  >
                    <div className="traveller-card-header added-traveller-header-custom">
                      <h3>Guest {index + 1}</h3>
                      {!allGuestsInfoRequired && (
                        <button
                          type="button"
                          className="remove-traveller-btn"
                          onClick={() => removeTraveller(index)}
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="traveller-form-grid">
                      {/* TITLE */}
                      <div className="form-group small-field">
                        <label>Title</label>

                        <select
                          className="booking-input"
                          {...register(`travellers.${index}.title`)}
                        >
                          <option value="Mr">Mr</option>
                          <option value="Mrs">Mrs</option>
                          <option value="Ms">Ms</option>
                          <option value="Miss">Miss</option>
                        </select>
                      </div>

                      {/* FIRST NAME */}
                      <div className="form-group">
                        <label>
                          First Name <sup>*</sup>
                        </label>

                        <input
                          type="text"
                          className="booking-input"
                          placeholder="First Name"
                          {...register(`travellers.${index}.firstName`, {
                            required: "First name is required",
                            pattern: {
                              value: /^[A-Za-z\s]+$/,
                              message: "Only letters and spaces are allowed",
                            },
                          })}
                          onChange={(e) => {
                            e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, "");
                          }}
                        />

                        {errors.travellers?.[index]?.firstName && (
                          <p className="booking-error">
                            {errors.travellers[index].firstName.message}
                          </p>
                        )}
                      </div>

                      {/* LAST NAME */}
                      <div className="form-group">
                        <label>Last Name *</label>

                        <input
                          type="text"
                          className="booking-input"
                          placeholder="Last Name"
                          {...register(`travellers.${index}.lastName`, {
                            required: "Last name is required",
                            pattern: {
                              value: /^[A-Za-z\s]+$/,
                              message: "Only letters and spaces are allowed",
                            },
                          })}
                          onChange={(e) => {
                            e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, "");
                          }}
                        />

                        {errors.travellers?.[index]?.lastName && (
                          <p className="booking-error">
                            {errors.travellers[index].lastName.message}
                          </p>
                        )}
                      </div>

                      {/* AGE */}
                      <div className="form-group small-field">
                        <label>Age</label>

                        <input
                          type="number"
                          className="booking-input"
                          placeholder="Age"
                          {...register(`travellers.${index}.age`, {
                            required: "Age is required",
                            min: {
                              value: 1,
                              message: "Invalid age",
                            },
                          })}
                        />

                        {errors.travellers?.[index]?.age && (
                          <p className="booking-error">
                            {errors.travellers[index].age.message}
                          </p>
                        )}
                      </div>

                      {/* GENDER */}
                      <div className="form-group small-field">
                        <label>
                          Gender <sup>*</sup>
                        </label>

                        <select
                          className="booking-input"
                          {...register(`travellers.${index}.gender`, {
                            required: "Gender is required",
                          })}
                        >
                          <option value="">Select Gender</option>
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="OTHER">Other</option>
                        </select>

                        {errors.travellers?.[index]?.gender && (
                          <p className="booking-error">
                            {errors.travellers[index].gender.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                <div className="traveller-card">
                  <h3 className="booking-contact-title">
                    Booking details will be sent to
                  </h3>

                  {/* EMAIL */}

                  <div className="form-group full-width">
                    <label>
                      Email Address <sup>*</sup>
                    </label>

                    <input
                      type="email"
                      className="booking-input"
                      placeholder="Email"
                      {...register("email", {
                        required: "Email is required",

                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

                          message: "Invalid email address",
                        },
                      })}
                    />

                    {errors.email && (
                      <p className="booking-error">{errors.email.message}</p>
                    )}
                  </div>

                  {/* PHONE */}

                  <div className="form-group">
                    <label>
                      Phone Number <sup>*</sup>
                    </label>

                    <div className="phone-wrapper">
                      <div className="country-code">
                        <select
                          className="booking-input"
                          value={leadGuest.countryCode}
                          onChange={(e) =>
                            setLeadGuest({
                              ...leadGuest,
                              countryCode: e.target.value,
                            })
                          }
                        >
                          {countryCodes.map((item, index) => (
                            <option key={index} value={item.code}>
                              {item.country} ({item.code})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="phone-number">
                        <input
                          type="tel"
                          className="booking-input"
                          placeholder="Phone Number"
                          inputMode="numeric"
                          maxLength={15}
                          {...register("phone", {
                            required: "Phone number is required",
                            pattern: {
                              value: /^[0-9]+$/,
                              message: "Phone number can contain numbers only",
                            },
                            minLength: {
                              value: 10,
                              message: "Enter a valid phone number",
                            },
                            onChange: (e) => {
                              e.target.value = e.target.value.replace(
                                /\D/g,
                                "",
                              );
                            },
                          })}
                        />

                        {errors.phone && (
                          <p className="booking-error">
                            {errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                {/* =================================================
                    BILLING ADDRESS
                ================================================= */}
                <div className="traveller-card">
                  <h3 className="booking-contact-title">Billing Address</h3>

                  {/* ADDRESS 1 */}

                  <div className="form-group full-width">
                    <label>
                      Address Line 1 <sup>*</sup>
                    </label>

                    <input
                      type="text"
                      className="booking-input"
                      placeholder="Address Line 1"
                      {...register("address1", {
                        required: "Address is required",
                      })}
                    />

                    {errors.address1 && (
                      <p className="booking-error">{errors.address1.message}</p>
                    )}
                  </div>

                  {/* ADDRESS 2 */}

                  <div className="form-group full-width">
                    <label>Address Line 2 (Optional)</label>

                    <input
                      type="text"
                      className="booking-input"
                      placeholder="Apartment, Suite, etc."
                      {...register("address2")}
                    />
                  </div>

                  <div className="billing-grid">
                    {/* COUNTRY */}

                    <div className="form-group">
                      <label>
                        Country <sup>*</sup>
                      </label>

                      <select
                        className="booking-input"
                        onFocus={() => {
                          void loadStateData().catch(() => { });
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

                      {errors.country && (
                        <p className="booking-error">
                          {errors.country.message}
                        </p>
                      )}
                    </div>

                    {/* STATE */}

                    <div className="form-group">
                      <label>
                        State <sup>*</sup>
                      </label>

                      <select
                        className="booking-input"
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
                        <p role="alert" className="booking-error">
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
                      {errors.state && (
                        <p className="booking-error">{errors.state.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="billing-grid">
                    {/* CITY */}

                    <div className="form-group">
                      <label>
                        City <sup>*</sup>
                      </label>

                      <input
                        type="text"
                        className="booking-input"
                        placeholder="City"
                        {...register("city", {
                          required: "City is required",
                        })}
                      />

                      {errors.city && (
                        <p className="booking-error">{errors.city.message}</p>
                      )}
                    </div>

                    {/* ZIP */}

                    <div className="form-group">
                      <label>
                        Zip / Postal Code <sup>*</sup>
                      </label>

                      <input
                        type="text"
                        className="booking-input"
                        placeholder="Zip Code"
                        maxLength={10}
                        {...register("zipCode", {
                          required: "Zip Code is required",
                          maxLength: {
                            value: 10,
                            message: "Zip Code cannot exceed 10 characters",
                          },
                        })}
                      />

                      {errors.zipCode && (
                        <p className="booking-error">
                          {errors.zipCode.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {/* =================================================
                    CARD DETAILS
                ================================================= */}
                <div className="traveller-card">
                  <h3 className="booking-contact-title">Card Details</h3>

                  <div className="billing-grid">
                    {/* CARD NUMBER */}

                    <div className="form-group">
                      <label>
                        Card Number <sup>*</sup>
                      </label>
                      <input
                        type="text"
                        className="booking-input"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        {...register("cardNumber", {
                          required: "Card Number is required",
                          pattern: {
                            value: /^[0-9 ]+$/,
                            message: "Invalid Card Number",
                          },
                          onChange: (e) => {
                            let value = e.target.value.replace(/\s/g, "");
                            value = value.replace(/\D/g, "");
                            value = value.slice(0, 16);
                            value = value.replace(/(.{4})/g, "$1 ").trim();
                            e.target.value = value;
                          },
                        })}
                      />
                      {errors.cardNumber && (
                        <p className="booking-error">
                          {errors.cardNumber.message}
                        </p>
                      )}
                    </div>

                    {/* CARD HOLDER */}

                    <div className="form-group">
                      <label>
                        Name on Card <sup>*</sup>
                      </label>

                      <input
                        type="text"
                        className="booking-input"
                        placeholder="Card Holder Name"
                        {...register("cardHolder", {
                          required: "Card Holder Name is required",
                          pattern: {
                            value: /^[A-Za-z ]+$/,
                            message: "Name can contain letters and spaces only",
                          },
                          onChange: (e) => {
                            e.target.value = e.target.value.replace(
                              /[^A-Za-z ]/g,
                              "",
                            );
                          },
                        })}
                      />

                      {errors.cardHolder && (
                        <p className="booking-error">
                          {errors.cardHolder.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="billing-grid">
                    {/* EXPIRY */}

                    <div className="form-group">
                      <label>
                        Valid To (MM/YY) <sup>*</sup>
                      </label>

                      <input
                        type="text"
                        className="booking-input"
                        placeholder="MM/YY"
                        maxLength={5}
                        {...register("expiryDate", {
                          required: "Expiry Date is required",
                          pattern: {
                            value: /^(0[1-9]|1[0-2])\/\d{2}$/,
                            message: "Use MM/YY format",
                          },
                          validate: (value) => {
                            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
                              return true;
                            }

                            const [month, year] = value.split("/");
                            const expiryMonth = Number(month);
                            const expiryYear = 2000 + Number(year);

                            const today = new Date();
                            const currentMonth = today.getMonth() + 1;
                            const currentYear = today.getFullYear();

                            if (
                              expiryYear < currentYear ||
                              (expiryYear === currentYear && expiryMonth < currentMonth)
                            ) {
                              return "Card has expired. Please enter a valid expiry date";
                            }

                            return true;
                          },
                        })}
                        onChange={handleExpiryChange}
                      />

                      {errors.expiryDate && (
                        <p className="booking-error">
                          {errors.expiryDate.message}
                        </p>
                      )}
                    </div>

                    {/* CVV */}

                    <div className="form-group">
                      <label>
                        CVV <sup>*</sup>
                      </label>

                      <input
                        type="password"
                        className="booking-input"
                        placeholder="CVV"
                        maxLength={4}
                        {...register("cvv", {
                          required: "CVV is required",
                          pattern: {
                            value: /^\d{3,4}$/,
                            message: "CVV must contain only numbers",
                          },
                          minLength: {
                            value: 3,
                            message: "Invalid CVV",
                          },
                          maxLength: {
                            value: 4,
                            message: "Invalid CVV",
                          },
                        })}
                        onChange={(e) => {
                          e.target.value = e.target.value.replace(/\D/g, "");
                        }}
                      />

                      {errors.cvv && (
                        <p className="booking-error">{errors.cvv.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="traveller-card cancellation-policy-card">
                  <div
                    className="cancellation-policy-header"
                    onClick={() =>
                      setShowCancellationPolicy(!showCancellationPolicy)
                    }
                  >
                    <span className="cancellation-title">
                      Cancellation Policy
                    </span>
                    <span className="cancellation-arrow">
                      {showCancellationPolicy ? (
                        <FaChevronUp />
                      ) : (
                        <FaChevronDown />
                      )}
                    </span>
                  </div>
                  {showCancellationPolicy && (
                    <div className="cancellation-policy-content">
                      {cancellationPolicy?.map((policy, policyIndex) => (
                        <div key={policyIndex}>
                          {policy?.rules?.map((rule, ruleIndex) => {
                            const formatDate = (date) => {
                              if (!date) return "";

                              const d = new Date(date);

                              const day = String(d.getDate()).padStart(2, "0");
                              const month = String(d.getMonth() + 1).padStart(
                                2,
                                "0",
                              );
                              const year = d.getFullYear();

                              return `${day}-${month}-${year}`;
                            };

                            const formatTime = (date) => {
                              if (!date) return "";

                              const d = new Date(date);

                              let hours = d.getHours();
                              const minutes = String(d.getMinutes()).padStart(
                                2,
                                "0",
                              );

                              const ampm = hours >= 12 ? "PM" : "AM";

                              hours = hours % 12 || 12;

                              return `${String(hours).padStart(2, "0")}:${minutes}:00 ${ampm}`;
                            };

                            return (
                              <div
                                className="cancellation-policy-rule"
                                key={ruleIndex}
                              >
                                <span className="policy-bullet">•</span>

                                <span>
                                  From {formatDate(rule.start)},{" "}
                                  {formatTime(rule.start)} to{" "}
                                  {formatDate(rule.end)}, {formatTime(rule.end)}{" "}
                                  <strong>
                                    ${Number(rule.value || 0).toFixed(2)}
                                  </strong>{" "}
                                  penalty will be charged
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {roomPolicy?.length > 0 && (
                  <div className="traveller-card cancellation-policy-card">
                    <div
                      className="cancellation-policy-header"
                      onClick={() => setShowRoomPolicy(!showRoomPolicy)}
                    >
                      <span className="cancellation-title">Room Policy</span>

                      <span className="cancellation-arrow">
                        {showRoomPolicy ? <FaChevronUp /> : <FaChevronDown />}
                      </span>
                    </div>

                    {showRoomPolicy && (
                      <div className="cancellation-policy-content">
                        {roomPolicy.map((policy, policyIndex) => (
                          <div
                            key={policyIndex}
                            className="room-policy-item"
                            style={{
                              marginBottom:
                                policyIndex === roomPolicy.length - 1
                                  ? "0"
                                  : "12px",
                            }}
                          >
                            {policy?.type && (
                              <div
                                style={{
                                  fontSize: "13px",
                                  fontWeight: "600",
                                  color: "#333",
                                  marginBottom: "4px",
                                }}
                              >
                                {policy.type}
                              </div>
                            )}

                            {policy?.text && (
                              <div
                                className="cancellation-policy-rule"
                                style={{
                                  marginBottom: "0",
                                }}
                              >
                                <span
                                  style={{
                                    whiteSpace: "pre-line",
                                  }}
                                >
                                  {removeHtmlTags(policy.text)}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* =================================================
                    PAYMENT BUTTON
                ================================================= */}
                <button
                  type="button"
                  className="payment-btn"
                  onClick={handleSubmit(onSubmit)}
                  disabled={hotelLoader}
                >
                  {hotelLoader ? "Processing..." : "Proceed To Payment"}
                </button>
              </div>
            </div>

            {/* =====================================================
                RIGHT SIDE
            ===================================================== */}

            <div className="hotel-booking-right">
              {/* HOTEL SUMMARY */}

              <div className="booking-summary-card">
                <img
                  src={heroImageMain}
                  alt={hotelName}
                  className="booking-summary-image"
                />

                <div className="booking-summary-content">
                  <h3>{hotelName}</h3>

                  <div className="booking-date-row">
                    <div>
                      <h5>
                        <FaCalendarAlt />
                        Check In
                      </h5>

                      <span>{checkIn}</span>
                    </div>

                    <div>
                      <h5>
                        <FaCalendarAlt />
                        Check Out
                      </h5>

                      <span>{checkOut}</span>
                    </div>
                  </div>

                  <div className="booking-room-info">
                    <p>
                      <FaHotel />
                      {selectedRoom?.roomName || roomName}
                    </p>

                    <p>
                      <FaUserFriends />
                      Adults: {totalAdults}, Children: {totalChildren}
                    </p>

                    {selectedRoom?.childAges?.length > 0 && (
                      <p>Child Ages: {selectedRoom.childAges.join(", ")}</p>
                    )}

                    {(selectedRoom?.boardBasis || boardBasis) && (
                      <p>{selectedRoom?.boardBasis || boardBasis}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* PRICE */}

              <div className="booking-price-card">
                <h3>
                  <FaMoneyBillWave />
                  Price Details
                </h3>

                <div className="price-row">
                  <span>
                    {totalNumberofRooms} Room ×{" "}
                    {Math.ceil(
                      (new Date(checkOut) - new Date(checkIn)) /
                      (1000 * 60 * 60 * 24),
                    )}{" "}
                    Nights
                  </span>

                  <span>${publishedRate.toFixed(2)}</span>
                </div>

                <div className="price-row">
                  <span>Savings</span>

                  <span>- ${show_saving_before_credit.toFixed(2)}</span>
                </div>

                {appliedCredit > 0 && (
                  <div className="price-row">
                    <span>Room Credits</span>
                    <span>- ${appliedCredit.toFixed(2)}</span>
                  </div>
                )}

                <hr />

                <div className="total-price">
                  <span>Total</span>
                  <h2>${finalHotelPrice.toFixed(2)}</h2>
                </div>
              </div>

              {/* credits */}

              <div className="hotel-credit-card">
                <div className="hotel-credit-balance">
                  <span className="hotel-credit-balance-icon">R</span>
                  <span>Room Credits balance is: {roomCoins}</span>
                </div>

                <div className="hotel-credit-limit-text">
                  Use up to {maxUsableCredit.toFixed(2)} Room Credits
                </div>

                <div className="hotel-credit-action-row">
                  <div className="hotel-credit-input-wrapper">
                    <input
                      type="number"
                      min="0"
                      max={maxUsableCredit}
                      step="0.01"
                      value={creditInput}
                      onChange={(e) => {
                        const value = e.target.value;

                        if (value === "") {
                          setCreditInput("");
                          return;
                        }

                        const numericValue = Number(value);

                        if (numericValue <= maxUsableCredit) {
                          setCreditInput(value);
                        }
                      }}
                      placeholder="0"
                      className="hotel-credit-input"
                    />

                    {creditInput && (
                      <button
                        type="button"
                        className="hotel-credit-clear-btn"
                        onClick={() => {
                          setCreditInput("");
                          setAppliedCredit(0);
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    className="hotel-credit-applied-btn"
                    onClick={() => {
                      const value = Number(creditInput);

                      if (value > 0 && value <= maxUsableCredit) {
                        setAppliedCredit(value);
                      }
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showBookingErrorPopup && (
        <div className="booking-error-overlay">
          <div className="booking-error-popup">
            <button
              className="booking-error-close"
              onClick={() => setShowBookingErrorPopup(false)}
            >
              ×
            </button>

            <div className="booking-error-info-icon">i</div>

            <h2>Booking Failed</h2>

            <p>
              You can try again or connect with us on
              contact@cresttravelclub.com If you are facing any issue.
            </p>

            <button
              className="booking-error-ok-btn"
              onClick={() => setShowBookingErrorPopup(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {showApiFailPopup && (
        <div className="booking-error-overlay">
          <div className="booking-error-popup">
            <div className="booking-error-info-icon">i</div>

            <h2>Payment Failed</h2>

            <p>{apiFailMessage}</p>

            <button
              type="button"
              className="booking-error-ok-btn"
              onClick={() => {
                setShowApiFailPopup(false);
                navigate(-1);
              }}
            >
              Go Back
            </button>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Hotel;
