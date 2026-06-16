import React, { useState } from "react";
import CompletedOrder from "../Components/Phase2/CompletedOrder";
import CafeteriaSidebar from "../Components/Phase2/CafeteriaSidebar";

const Complete = () => {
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
          <CompletedOrder />
        </div>

      </div>
    </div>
  );
};

export default Complete;