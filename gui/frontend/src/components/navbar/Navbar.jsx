import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import vguard_logo from "../../assets/images/vguard_logo.webp";
import hypervise_logo from "../../assets/images/hypervise-blue-logo.png";
import { getFormattedDateTime } from "../../utils/utilsFunctions.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { ShutdownIcon } from "../svgicons/SvgIcons.jsx";
import { Dropdown, Switch } from "antd";

export default function Navbar({ handleFunc, title, handleShutDown }) {
  const [dateTime, setDateTime] = useState(getFormattedDateTime());
  const [dataCollection, setDataCollection] = useState(false);

  const navigate = useNavigate();
  const { fetchUser } = useAuth();

  useEffect(() => {
    const interval = setInterval(() => {
      setDateTime(getFormattedDateTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (fetchUser) fetchUser();
  }, []);

  /* ---------------- DROPDOWN CONTENT ---------------- */
  const dropdownContent = (
    <div className="bg-white rounded-lg  shadow-lg border w-56 border-gray-200  h-16 flex items-center justify-center gap-5">
      

      <div className="p-2 gap-3 flex items-center">
        <span className="text-sm font-medium text-gray-800">
          Data Collection
        </span>
        <Switch
          checked={dataCollection}
          onChange={(checked) => setDataCollection(checked)}
        />
      </div>
    </div>
  );

  return (
    <header className="w-full h-16 bg-white shadow flex items-center justify-between px-12">
      {/* LEFT SECTION */}
      <div className="flex items-center gap-4">
        <img
          src={hypervise_logo}
          alt="Hypervise"
          className="h-8 cursor-pointer"
          onClick={() =>
            title === "inspection software" ? handleFunc() : navigate("/")
          }
        />
      </div>

      {/* CENTER TITLE */}
      <p className="text-sm font-semibold tracking-wide text-gray-700">
        TM AUTOMOTIVE SEATING HEADREST
      </p>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-6">
        {/* DATE TIME */}
        <p className="text-sm text-gray-600">{dateTime}</p>

        {/* SHUTDOWN */}
        <button
          onClick={handleShutDown}
          className="p-2 rounded hover:bg-gray-100 transition"
        >
          <ShutdownIcon />
        </button>

        {/* V-GUARD DROPDOWN */}
        <Dropdown
          overlay={dropdownContent}
          trigger={["click"]}
          placement="bottomRight"
        >
          <img
            src={vguard_logo}
            alt="V-Guard"
            className="h-8 cursor-pointer"
          />
        </Dropdown>
      </div>
    </header>
  );
}
