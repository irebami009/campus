import React from "react";
import {
  TrendingUp,
  CheckCircle,
  Clock,
  ClipboardList,
  LayoutDashboard
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const AdminDashboard = ({ darkMode, setDarkMode }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Admin";

  // ================= DYNAMIC DATA =================
  const complaints =
    JSON.parse(localStorage.getItem("complaints")) || [];

  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    (item) => !item.response
  ).length;

  const respondedComplaints = complaints.filter(
    (item) => item.response
  ).length;

  const resolutionRate = totalComplaints > 0 
    ? Math.round((respondedComplaints / totalComplaints) * 100) 
    : 0;

  const stats = [
    {
      title: "Total Complaints",
      value: totalComplaints,
      icon: ClipboardList,
      color: "text-blue-500"
    },
    {
      title: "Pending Review",
      value: pendingComplaints,
      icon: Clock,
      color: "text-yellow-500"
    },
    {
      title: "Responded",
      value: respondedComplaints,
      icon: CheckCircle,
      color: "text-green-500"
    },
    {
      title: "Resolution Rate",
      value: `${resolutionRate}%`,
      icon: TrendingUp,
      color: "text-emerald-500"
    }
  ];

  return (
    <div className="flex-1 min-h-screen">
      {/* ================= TOP NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Admin Panel"
        subtitle="Governance System"
        icon={LayoutDashboard}
        showSearch={false}
      />

      {/* ================= MAIN CONTENT ================= */}
      <div className={`p-8 ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}>

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Welcome back, {userName} 🏛
          </h1>
          <p className="text-gray-500 mt-2">
            Manage complaints and system governance
          </p>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className={`p-6 rounded-2xl border shadow-sm hover:shadow-md transition ${
                  darkMode
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}
              >
                <Icon className={item.color} size={22} />

                <h2 className="text-2xl font-bold mt-3">
                  {item.value}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <ActionCard
              darkMode={darkMode}
              title="Review Complaints"
              desc="Check new student reports"
              color="bg-yellow-500"
            />

            <ActionCard
              darkMode={darkMode}
              title="Approve Requests"
              desc="Send validated issues forward"
              color="bg-green-500"
            />

            <ActionCard
              darkMode={darkMode}
              title="Escalate Issues"
              desc="Forward to school management"
              color="bg-red-500"
            />
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">
            Recent Activity
          </h2>

          <div className={`rounded-2xl p-5 border ${
            darkMode
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}>
            {complaints.length === 0 ? (
              <p className="text-sm text-gray-500">
                No recent activity
              </p>
            ) : (
              complaints
                .slice()
                .reverse()
                .slice(0, 5)
                .map((item) => (
                  <Activity
                    key={item.id}
                    text={`${item.category} complaint`}
                    status={
                      item.response
                        ? "Responded"
                        : "Pending"
                    }
                  />
                ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;

/* ================= QUICK ACTION CARD ================= */
const ActionCard = ({ title, desc, color, darkMode }) => {
  return (
    <div className={`p-5 rounded-2xl border shadow-sm hover:shadow-md transition cursor-pointer ${
      darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
    }`}>
      <div className={`w-10 h-10 rounded-xl ${color}`}></div>

      <h3 className="font-semibold mt-3">{title}</h3>
      <p className={`text-sm mt-1 ${
        darkMode ? "text-gray-300" : "text-gray-500"
      }`}>
        {desc}
      </p>
    </div>
  );
};

/* ================= ACTIVITY ROW ================= */
const Activity = ({ text, status }) => {
  const statusColor =
    status === "Responded"
      ? "text-green-500"
      : "text-yellow-500";

  return (
    <div className="flex justify-between py-3 border-b last:border-none">
      <span className="text-sm">{text}</span>
      <span className={`text-sm font-medium ${statusColor}`}>
        {status}
      </span>
    </div>
  );
};