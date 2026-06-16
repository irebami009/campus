import React, { useState } from "react";
import StudentSidebar from "../Components/Phase1/StudentSidebar";
import OrderFood from "../Components/Phase1/OrderFood";
import StudentProfile from "../Components/Phase1/StudentProfile";

const Profile = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900 min-h-screen" : "bg-gray-50 min-h-screen"}>

      {/* ================= FIXED SIDEBAR ================= */}
      <div className="fixed top-0 left-0 h-screen w-72 z-50">
        <StudentSidebar darkMode={darkMode} />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="ml-72 min-h-screen">
        <StudentProfile
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      </div>

    </div>
  );
};

export default Profile;