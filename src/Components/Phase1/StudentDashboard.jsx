import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UtensilsCrossed,
  AlertTriangle,
  ClipboardList,
  Bell,
  TrendingUp,
  Megaphone,
  Calendar,
  User
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const StudentDashboard = ({ darkMode, setDarkMode }) => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Student";

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/get_announcements.php`)
      .then((res) => res.json())
      .then((data) => {
        setAnnouncements(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Error fetching announcements:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex-1 min-h-screen">
      {/* ================= TOP NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Campus Life Hub"
        subtitle="Student Portal"
        showSearch={false}
      />

      {/* ================= MAIN ================= */}
      <div className={`p-8 ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}>
        {/* WELCOME SECTION */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {userName} 
          </h1>
          <p className="text-gray-500 mt-1.5 font-medium">
            Quickly access and manage your campus services
          </p>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card
            darkMode={darkMode}
            icon={<UtensilsCrossed size={22} className="text-emerald-500" />}
            title="Order Food"
            desc="Skip queue & order meals from cafeteria"
            onClick={() => navigate("/order-food")}
          />
          <Card
            darkMode={darkMode}
            icon={<AlertTriangle size={22} className="text-amber-500" />}
            title="Report Issue"
            desc="Water, electricity, internet, security issues"
            onClick={() => navigate("/report-issue")}
          />
          <Card
            darkMode={darkMode}
            icon={<ClipboardList size={22} className="text-indigo-500" />}
            title="Track Complaints"
            desc="Check status and view responses on reports"
            onClick={() => navigate("/my-reports")}
          />
        </div>

        {/* ANNOUNCEMENTS SECTION */}
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Megaphone size={20} className="text-emerald-500 animate-bounce" />
            Campus Broadcasts & Announcements
          </h2>

          {loading ? (
            <p className="text-sm text-gray-500">Loading broadcasts...</p>
          ) : announcements.length === 0 ? (
            <div className={`p-8 rounded-2xl border text-center ${
              darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"
            }`}>
              <Megaphone size={30} className="mx-auto mb-3 text-gray-400 opacity-60" />
              <p className="text-sm font-bold text-gray-500">No active announcements today</p>
              <p className="text-xs text-gray-400 mt-1">Updates from cafeteria staff will show up here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border shadow-sm transition-all duration-300 hover:shadow-md ${
                    darkMode
                      ? "bg-gray-900 border-gray-800 hover:border-gray-700"
                      : "bg-white border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <h3 className="font-extrabold text-sm leading-snug">{item.title}</h3>
                    <span className="text-[10px] font-bold shrink-0 bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider">
                      Broadcast
                    </span>
                  </div>

                  <p className={`text-xs leading-relaxed mb-4 font-semibold ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}>
                    {item.message}
                  </p>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 font-bold">
                    <div className="flex items-center gap-1">
                      <User size={10} />
                      <span>{item.created_by}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar size={10} />
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

/* ================= CARD ================= */
const Card = ({ icon, title, desc, darkMode, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`p-6 rounded-2xl border transition-all duration-300 hover:scale-[1.01] hover:shadow-md cursor-pointer text-left flex gap-4 items-start ${
        darkMode
          ? "bg-gray-900 border-gray-850 hover:border-gray-750"
          : "bg-white border-gray-200 hover:border-gray-300"
      }`}
    >
      <div className={`p-3 rounded-xl shrink-0 ${
        darkMode ? "bg-gray-800" : "bg-gray-50"
      }`}>
        {icon}
      </div>
      <div>
        <h3 className="font-extrabold text-base tracking-tight">{title}</h3>
        <p className={`text-xs mt-1.5 leading-relaxed font-semibold ${
          darkMode ? "text-gray-400" : "text-gray-500"
        }`}>
          {desc}
        </p>
      </div>
    </div>
  );
};