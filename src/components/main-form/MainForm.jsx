import React, { lazy, startTransition, Suspense, useState } from "react";
import android from "../../assets/images/android.png";
import ios from "../../assets/images/ios.png";
import {
  LuHotel,
  LuPlane,
  LuMap,
  LuHouse,
  LuShip,
  LuCar,
  LuCompass,
  LuTicket,
} from "react-icons/lu";
import { FaCar, FaAppStoreIos, FaGooglePlay } from "react-icons/fa";
import { MdKayaking } from "react-icons/md";
import FlightForm from "./forms/FlightForm";
const HotelForm = lazy(() => import("./HotelForm/HotelForm"));
import HeaderInner from "../../reuseable-components/HeaderInner";
const CarForm = lazy(() => import("./CarRental/CarForm"));
const ActivityForm = lazy(() => import("./Activity/ActivityForm"));
const VacationForm = lazy(() => import("./Vacations/VacationForm"));
import "./mainform.css";
const MainForm = () => {
  const categories = [
    {
      id: 1,
      label: "Hotels",
      icon: LuHotel,
    },

    {
      id: 2,
      label: "Flights",
      icon: LuPlane,
    },

    {
      id: 3,
      label: "Car Rental",
      icon: FaCar,
    },
    {
      id: 4,
      label: "Activities",
      icon: MdKayaking,
    },
    {
      id: 5,
      label: "Vacations",
      icon: LuHouse,
    },

    {
      id: 6,
      label: "Tours",
      icon: LuCompass,
    },

    {
      id: 7,
      label: "Cruises",
      icon: LuShip,
    },
    {
      id: 8,
      label: "Events",
      icon: LuTicket,
    },
  ];
  const renderForm = () => {
    switch (activeTab) {
      case 1:
        return <HotelForm />;

      case 2:
        return <FlightForm />;

      case 3:
        return <CarForm />;

      case 4:
        return <ActivityForm />;
      case 5:
        return <VacationForm />;

      default:
        return (
          <div className="app-download-section">
            <div className="app-download-content">
              <h2>Access This Service Through Our Mobile App!</h2>

              <p>
                To enjoy this service download the Crest Travel Club mobile app.
                Scan the QR code or click on the button below to download the
                app and get started!
              </p>

              <div className="app-download-buttons">
                <a
                  href="https://play.google.com/store/apps/details?id=com.ctc.travelclub&pcampaignid=web_share"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-store-btn"
                >
                  <FaGooglePlay />
                  <div>
                    <small>GET IT ON</small>
                    <strong>Google Play</strong>
                  </div>
                </a>

                <a
                  href="https://apps.apple.com/us/app/crest-travel-club/id6837283820"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-store-btn"
                >
                  <FaAppStoreIos />
                  <div>
                    <small>Download on the</small>
                    <strong>App Store</strong>
                  </div>
                </a>
              </div>
            </div>

            <div className="app-download-image">
              <div className="app-qr-box">
                <p className="app-qr-title">Scan to Download Android App</p>
                <img src={android} alt="Scan QR code to download Android app" />
              </div>

              <div className="app-qr-box">
                <p className="app-qr-title">Scan to Download iOS App</p>
                <img src={ios} alt="Scan QR code to download iOS app" />
              </div>
            </div>
          </div>
        );
    }
  };
  const [activeTab, setActiveTab] = useState(categories[0].id);

  return (
    <>
      <div className="main-booking">
        <HeaderInner />
        <div className="travel-section-modify">
          <div className="container">
            <section className="travel-section">
              <div className="tabs-wrapper">
                {categories.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      className={`tab-item ${
                        activeTab === item.id ? "active" : ""
                      }`}
                      onClick={() =>
                        startTransition(() => setActiveTab(item.id))
                      }
                    >
                      <div className="icon-box">
                        <Icon size={24} />
                      </div>

                      <span>{item.label}</span>

                      {activeTab === item.id && (
                        <div className="active-indicator"></div>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="tab-content">
                <Suspense fallback={null}>{renderForm()}</Suspense>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default MainForm;
