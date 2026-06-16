import React, { useState } from "react";
import {
  Send,
  User,
  Tag,
  Bell,
  Moon,
  Sun,
  ChefHat,
  ShieldAlert
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardTopNav from "../DashboardTopNav";

const ReportIssue = ({ darkMode, setDarkMode }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Student";

  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("General");

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  const submitComplaint = () => {
    if (!message.trim()) {
      toast.error("Please write your complaint");
      return;
    }

    const complaint = {
      id: Date.now(),
      user: userName,
      category,
      message,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const storageKey =
      category === "Food" ? "foodComplaints" : "complaints";

    const existing =
      JSON.parse(localStorage.getItem(storageKey)) || [];

    localStorage.setItem(
      storageKey,
      JSON.stringify([complaint, ...existing])
    );

    // Notify the appropriate role
    const notifyTarget = category === "Food" ? "staff" : "admin";
    fetch(`${API_BASE}/create_notification.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "New Complaint Submitted",
        message: `${userName} reported a ${category} issue: "${message.slice(0, 80)}${message.length > 80 ? "..." : ""}"`,
        type: "complaint",
        target: notifyTarget
      }),
    }).catch(err => console.log("Notification error:", err));

    // Confirm to the student
    fetch(`${API_BASE}/create_notification.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Complaint Received",
        message: `Hi ${userName}, your ${category} complaint has been submitted and is under review.`,
        type: "complaint",
        target: userName.toLowerCase()
      }),
    }).catch(err => console.log("Notification error:", err));

    setMessage("");
    setCategory("General");

    toast.success("Complaint submitted successfully!");
  };

  return (
    <div className={`min-h-screen flex flex-col ${
      darkMode ? "bg-neutral-950 text-white" : "bg-gray-50 text-gray-900"
    }`}>

      {/* ================= TOP NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Report Issue"
        subtitle="Student Portal"
        icon={ShieldAlert}
        showSearch={false}
      />

      {/* ================= MAIN ================= */}
      <div className="p-8 md:p-10 max-w-5xl mx-auto w-full">

        {/* HEADER */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2.5 rounded-xl ${
              darkMode ? "bg-white" : "bg-gray-900"
            }`}>
              <ShieldAlert size={24} className={darkMode ? "text-black" : "text-white"} />
            </div>

            <h1 className="text-3xl font-extrabold">
              Report an Issue
            </h1>
          </div>

          <p className="text-gray-500">
            Send complaints directly to campus management
          </p>
        </div>

        {/* CARD */}
        <div className={`rounded-2xl p-8 border ${
          darkMode
            ? "bg-neutral-900 border-neutral-800"
            : "bg-white border-gray-200"
        }`}>

          {/* USER BOX */}
          <div className={`mb-6 flex items-center gap-4 p-4 rounded-2xl border ${
            darkMode
              ? "bg-neutral-800/50 border-neutral-800"
              : "bg-gray-50 border-gray-100"
          }`}>

            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              darkMode ? "bg-white text-black" : "bg-gray-900 text-white"
            }`}>
              <User size={20} />
            </div>

            <div>
              <p className="text-xs text-gray-400 uppercase">Logged in as</p>
              <h3 className="font-bold text-lg">{userName}</h3>
            </div>
          </div>

          {/* CATEGORY */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-sm font-semibold mb-3">
              <Tag size={16} />
              Complaint Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full p-4 rounded-xl border ${
                darkMode
                  ? "bg-neutral-800 border-neutral-700 text-white"
                  : "bg-white border-gray-200"
              }`}
            >
              <option>General</option>
              <option>Food</option>
              <option>Water</option>
              <option>Electricity</option>
              <option>Internet</option>
              <option>Hostel</option>
              <option>Security</option>
            </select>
          </div>

          {/* MESSAGE */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the issue..."
            className={`w-full h-44 p-5 rounded-xl border resize-none ${
              darkMode
                ? "bg-neutral-800 border-neutral-700 text-white"
                : "bg-white border-gray-200"
            }`}
          />

          {/* BUTTON */}
          <button
            onClick={submitComplaint}
            className="w-full mt-6 py-4 rounded-xl bg-black text-white font-bold flex items-center justify-center gap-2"
          >
            <Send size={18} />
            Submit Complaint
          </button>

          {/* FOOTER */}
          <div className="mt-4 text-xs text-center text-gray-400">
            All complaints are tracked and resolved within 48 hours
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportIssue;