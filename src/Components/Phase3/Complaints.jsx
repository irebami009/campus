import React, { useEffect, useState } from "react";
import { Bell, Calendar } from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const Complaints = ({ darkMode, setDarkMode }) => {
  const [complaints, setComplaints] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Admin";

  // LOAD
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("complaints")) || [];
    setComplaints([...stored].reverse());
  }, []);

  // FILTER
  const filteredComplaints = complaints.filter(item =>
    item.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.message?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div
      className={`flex flex-col min-h-screen transition-all duration-300 ${
        darkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Student Complaints"
        subtitle="Complaints Overview"
        icon={Bell}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search student complaints..."
      />

      {/* CONTENT */}
      <div className="flex-1 p-8 max-w-4xl mx-auto w-full">
        <h1 className="text-2xl font-bold mb-6">Submitted Student Complaints</h1>

        {filteredComplaints.length === 0 ? (
          <p className="text-center text-gray-500 mt-20">
            No complaints found matching search criteria.
          </p>
        ) : (
          <div className="grid gap-5">
            {filteredComplaints.map((item) => (
              <div
                key={item.id}
                className={`p-6 rounded-2xl border shadow-sm transition-all hover:shadow-md ${
                  darkMode
                    ? "bg-gray-800 border-gray-800"
                    : "bg-white border-gray-200"
                }`}
              >
                {/* HEADER */}
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold text-base">{item.user}</h2>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold">
                    <Calendar size={12} />
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                {/* CATEGORY */}
                <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold border ${
                  darkMode ? "bg-gray-800 text-gray-800 border-gray-800" : "bg-gray-100 text-gray-650 border-gray-250"
                }`}>
                  {item.category}
                </span>

                {/* MESSAGE */}
                <p className="mt-4 text-sm opacity-80 leading-relaxed font-semibold">
                  {item.message}
                </p>

                {item.response && (
                  <div className={`mt-4 p-4 rounded-xl border ${
                    darkMode ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400" : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}>
                    <p className="text-xs font-black uppercase tracking-wider mb-1">Response sent:</p>
                    <p className="text-sm font-semibold">{item.response}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Complaints;