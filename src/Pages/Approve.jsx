import React, { useState } from "react";
import Complaints from "../Components/Phase3/Complaints";
import AdminSidebar from "../Components/Phase3/AdminSidebar";
import ApproveComplaints from "../Components/Phase3/ApproveComplaints";

const Approve = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900 min-h-screen" : "bg-gray-50 min-h-screen"}>

      {/* ================= FIXED SIDEBAR ================= */}
      <div className="fixed top-0 left-0 h-screen w-72 z-50">
        <AdminSidebar darkMode={darkMode} />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="ml-72 min-h-screen">
        <ApproveComplaints
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      </div>

    </div>
  );
};

export default Approve;