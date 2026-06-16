import React, { useState } from "react";
import StudentSidebar from "../Components/Phase1/StudentSidebar";
import MyReport from "../Components/Phase1/MyReport";

const MyReports = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900" : "bg-gray-50"}>
      <div className="flex h-screen overflow-hidden">

        {/* SIDEBAR */}
        <div className="w-72 flex-shrink-0 h-screen sticky top-0">
          <StudentSidebar darkMode={darkMode} />
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 overflow-y-auto">
          <MyReport
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
        </div>

      </div>
    </div>
  );
};

export default MyReports;