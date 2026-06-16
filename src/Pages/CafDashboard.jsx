import React, { useState } from "react";
import CafeteriaSidebar from "../Components/Phase2/CafeteriaSidebar";
import CafeteriaDashboard from "../Components/Phase2/CafeteriaDashboard";

const CafDashboard = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900 min-h-screen" : "bg-gray-50 min-h-screen"}>

      {/* ================= FIXED SIDEBAR ================= */}
      <div className="fixed top-0 left-0 h-screen w-72 z-50">
        <CafeteriaSidebar darkMode={darkMode} />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="ml-72 min-h-screen">
        <CafeteriaDashboard
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      </div>

    </div>
  );
};

export default CafDashboard;