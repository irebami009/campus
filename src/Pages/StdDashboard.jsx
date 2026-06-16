import React, { useState } from "react";
import StudentSidebar from "../Components/Phase1/StudentSidebar";
import StudentDashboard from "../Components/Phase1/StudentDashboard";

const StdDashboard = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900" : "bg-gray-50"}>
      <div className="flex h-screen overflow-hidden">

        {/* SIDEBAR */}
        <div className="w-72 flex-shrink-0 h-screen sticky top-0">
          <StudentSidebar darkMode={darkMode} />
        </div>

        {/* MAIN */}
        <div className="flex-1 overflow-y-auto">

          {/* NO pt-20 here — REMOVE ALL EXTRA SPACING */}
          <StudentDashboard
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />

        </div>

      </div>
    </div>
  );
};

export default StdDashboard;