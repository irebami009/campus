import React, { useEffect, useState } from "react";
import {
  Clock,
  CheckCircle,
  MessageSquare,
  Send,
  Tag,
  ShieldAlert,
  Calendar,
  AlertTriangle,
  Reply
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const FoodComplaints = ({ darkMode, setDarkMode }) => {
  const [complaints, setComplaints] = useState([]);
  const [responses, setResponses] = useState({});
  const [searchValue, setSearchValue] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Cafeteria Staff";

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("foodComplaints"));
    setComplaints(Array.isArray(stored) ? stored : []);
  }, []);

  const saveComplaints = (updated) => {
    setComplaints(updated);
    localStorage.setItem("foodComplaints", JSON.stringify(updated));
  };

  const updateStatus = (id, status) => {
    const updated = complaints.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    saveComplaints(updated);
  };

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  const sendResponse = (id) => {
    const text = responses[id];

    if (!text || !text.trim()) return;

    const complaint = complaints.find((item) => item.id === id);

    const updated = complaints.map((item) =>
      item.id === id
        ? {
            ...item,
            response: text,
            status: "Resolved",
            notified: false,
          }
        : item
    );

    saveComplaints(updated);

    // Notify the student who submitted the food complaint
    if (complaint && complaint.user) {
      fetch(`${API_BASE}/create_notification.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Food Complaint Response",
          message: `Your food complaint has been resolved: "${text.slice(0, 80)}${text.length > 80 ? "..." : ""}"`,
          type: "complaint",
          target: complaint.user.toLowerCase()
        }),
      }).catch(err => console.log("Notification error:", err));
    }

    setResponses((prev) => ({
      ...prev,
      [id]: ""
    }));
  };

  // ================= SEARCH FILTER =================
  const filteredComplaints = complaints.filter(item =>
    item.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.message?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.status?.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={`flex flex-col min-h-screen ${darkMode ? "bg-neutral-950 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Food Complaints"
        subtitle="Cafeteria Panel"
        icon={ShieldAlert}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search complaints..."
      />

      <div className="p-6 md:p-10 max-w-4xl mx-auto w-full flex-1">
        {filteredComplaints.length === 0 ? (
          <div className="text-center py-24 max-w-md mx-auto">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
              darkMode ? "bg-neutral-800" : "bg-gray-200"
            }`}>
              <ShieldAlert size={36} className={darkMode ? "text-neutral-600" : "text-gray-400"} />
            </div>
            <h3 className={`text-lg font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}>No complaints found</h3>
            <p className={`text-sm ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>
              {searchValue ? "No complaints match your search query." : "Food complaints from students will appear here for you to review and resolve."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredComplaints.map((item) => (
              <div key={item.id} className={`rounded-2xl p-6 shadow-sm transition-all duration-300 hover:shadow-lg ${
                darkMode
                  ? "bg-neutral-900 border border-neutral-800 hover:border-neutral-600"
                  : "bg-white border border-gray-200 hover:border-gray-300"
              }`}>
                {/* HEADER */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md ${
                      darkMode ? "bg-neutral-800 text-neutral-300" : "bg-gray-100 text-gray-600"
                    }`}>
                      {item.user?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-bold text-base">{item.user}</h2>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5 font-semibold">
                        <Calendar size={12} />
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border ${
                    item.status === "Resolved"
                      ? (darkMode ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-700 border-emerald-200")
                      : item.status === "In Progress"
                      ? (darkMode ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-blue-50 text-blue-700 border-blue-200")
                      : (darkMode ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-amber-50 text-amber-700 border-amber-200")
                  }`}>
                    {item.status === "Resolved" ? <CheckCircle size={12} /> : item.status === "In Progress" ? <Clock size={12} /> : <AlertTriangle size={12} />}
                    {item.status || "Pending"}
                  </span>
                </div>

                {/* CATEGORY */}
                <div className="flex items-center gap-2 mb-3">
                  <Tag size={14} className={darkMode ? "text-neutral-500" : "text-gray-400"} />
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    darkMode
                      ? "bg-neutral-800 text-neutral-400 border-neutral-700"
                      : "bg-gray-50 text-gray-600 border-gray-200"
                  }`}>
                    {item.category}
                  </span>
                </div>

                {/* MESSAGE */}
                <div className={`p-4 rounded-xl mb-5 ${
                  darkMode ? "bg-neutral-800/50 border border-neutral-800" : "bg-gray-50 border border-gray-100"
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare size={14} className={darkMode ? "text-neutral-500" : "text-gray-400"} />
                    <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-400"}`}>Complaint</span>
                  </div>
                  <p className="text-sm leading-relaxed font-semibold">
                    {item.message}
                  </p>
                </div>

                {/* RESPONSE BOX */}
                <div className="mb-5">
                  <label className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-2 ${darkMode ? "text-slate-500" : "text-gray-500"}`}>
                    <Reply size={14} />
                    Your Response
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={responses[item.id] || ""}
                      onChange={(e) =>
                        setResponses({
                          ...responses,
                          [item.id]: e.target.value
                        })
                      }
                      placeholder="Write a response to the student..."
                      className={`flex-1 rounded-xl px-4 py-3 text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                        darkMode
                          ? "bg-neutral-800 border border-neutral-700 text-white placeholder:text-neutral-600 focus:border-blue-500"
                          : "bg-white border border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-blue-400"
                      }`}
                    />

                    <button
                      onClick={() => sendResponse(item.id)}
                      className={`px-5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md ${
                        darkMode
                          ? "bg-white text-black hover:bg-neutral-200"
                          : "bg-black text-white hover:bg-gray-800"
                      }`}
                    >
                      <Send size={16} />
                      Send
                    </button>
                  </div>
                </div>

                {/* STATUS BUTTONS */}
                <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-neutral-800">
                  <button
                    onClick={() => updateStatus(item.id, "In Progress")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md ${
                      darkMode
                        ? "bg-neutral-800 text-white hover:bg-neutral-700 border border-neutral-700"
                        : "bg-gray-900 text-white hover:bg-gray-800"
                    }`}
                  >
                    <Clock size={16} />
                    In Progress
                  </button>

                  <button
                    onClick={() => updateStatus(item.id, "Resolved")}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md"
                  >
                    <CheckCircle size={16} />
                    Resolve
                  </button>
                </div>

                {/* SHOW RESPONSE */}
                {item.response && (
                  <div className={`mt-4 p-4 rounded-xl border ${
                    darkMode
                      ? "bg-emerald-500/5 border-emerald-500/20"
                      : "bg-emerald-50 border-emerald-200"
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle size={14} className="text-emerald-600" />
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Staff Response</span>
                    </div>
                    <p className="text-sm text-emerald-800 mt-1">{item.response}</p>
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

export default FoodComplaints;