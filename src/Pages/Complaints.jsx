import React, { useState } from "react";
import FoodComplaints from "../Components/Phase2/FoodComplaints";
import CafeteriaSidebar from "../Components/Phase2/CafeteriaSidebar";

const Complaints = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900" : "bg-gray-50"}>
      <div className="flex h-screen overflow-hidden">

        {/* SIDEBAR (FIXED) */}
        <div className="w-72 flex-shrink-0 h-screen sticky top-0">
          <CafeteriaSidebar darkMode={darkMode} />
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 overflow-y-auto">
          <FoodComplaints />
        </div>

      </div>
    </div>
  );
};

export default Complaints;