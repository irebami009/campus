import React, { useState } from "react";
import AdminSidebar from "../Components/Phase3/AdminSidebar";
import AdminReportsComponent from "../Components/Phase3/AdminReports";

const AdminReports = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "bg-gray-900 min-h-screen" : "bg-gray-50 min-h-screen"}>

      {/* ================= FIXED SIDEBAR ================= */}
      <div className="fixed top-0 left-0 h-screen w-72 z-50">
        <AdminSidebar darkMode={darkMode} />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="ml-72 min-h-screen">
        <AdminReportsComponent
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      </div>

    </div>
  );
};

export default AdminReports;
