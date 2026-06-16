import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  CheckCircle,
  Clock,
  ClipboardList
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const MyReport = ({ darkMode, setDarkMode }) => {
  const [reports, setReports] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Student";

  // ================= LOAD =================
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("complaints"));

    if (Array.isArray(stored)) {
      const userReports = stored.filter(
        (item) => item.user === userName
      );

      setReports([...userReports].reverse());
    } else {
      setReports([]);
    }
  }, [userName]);

  // ================= ICON LOGIC =================
  const StatusIcon = ({ item }) => {
    if (item.response) {
      return <CheckCircle size={14} className="text-green-500" />;
    }

    if (item.status === "In Progress") {
      return <Clock size={14} className="text-blue-500" />;
    }

    return <MessageSquare size={14} className="text-yellow-500" />;
  };

  return (
    <div
      className={`flex flex-col min-h-screen ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* ================= NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="My Reports"
        subtitle="Track submitted issues"
        icon={ClipboardList}
        showSearch={false}
      />

      {/* ================= CONTENT ================= */}
      <div className="p-8 max-w-5xl mx-auto w-full">
        <h2 className="text-xl font-bold mb-6">
          Submitted Complaints
        </h2>

        {reports.length === 0 ? (
          <p className="text-gray-500 text-center mt-20">
            You have not submitted any complaints yet
          </p>
        ) : (
          <div className="grid gap-5">
            {reports.map((item) => (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all hover:shadow-md ${
                  darkMode
                    ? "bg-gray-800/40 border-gray-700 hover:border-gray-600"
                    : "bg-white border-gray-200/80 hover:border-gray-300"
                }`}
              >

                {/* HEADER */}
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <StatusIcon item={item} />
                    <h3 className="font-bold text-sm tracking-tight">{item.category}</h3>
                  </div>

                  <span className="text-xs text-gray-500 font-semibold">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                {/* MESSAGE */}
                <p className="text-xs opacity-80 mb-3.5 leading-relaxed">
                  {item.message}
                </p>

                {/* STATUS */}
                <div className="flex items-center gap-1 text-xs mb-3 font-semibold">
                  <span>Status:</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    item.response
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900"
                      : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900"
                  }`}>
                    {item.response ? "Responded" : item.status || "Pending"}
                  </span>
                </div>

                {/* RESPONSE */}
                {item.response ? (
                  <div className="mt-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-300 border dark:border-slate-700">
                    <p className="text-xs font-black mb-1 text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      Management Response:
                    </p>
                    <p className="text-xs leading-relaxed font-semibold">{item.response}</p>
                  </div>
                ) : (
                  <p className="text-[11px] text-gray-400 font-semibold">
                    No response yet from admin
                  </p>
                )}

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReport;