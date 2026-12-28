import React from "react";
import { LuPhoneCall } from "react-icons/lu";
import "./FixedCallButton.css";

const FixedCallButton = () => {
  return (
    <div className="cm-fixed-btn">
      <a href="tel:+18556691035">
        <span className="cm-call-icon">
          <LuPhoneCall />
        </span>
        <span className="cm-phone-number">+1 (855) 669-1035</span>
      </a>
    </div>
  );
};

export default FixedCallButton;
