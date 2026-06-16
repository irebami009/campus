import React, { useEffect, useState } from "react";
import { Eye, Send, X, ClipboardList } from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const ApproveComplaints = ({ darkMode, setDarkMode }) => {
  const [complaints, setComplaints] = useState([]);
  const [selected, setSelected] = useState(null);
  const [response, setResponse] = useState("");
  const [searchValue, setSearchValue] = useState("");

  // LOAD
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("complaints")) || [];
    setComplaints(stored.reverse());
  }, []);

  // SAVE
  const save = (data) => {
    setComplaints([...data].reverse());
    localStorage.setItem("complaints", JSON.stringify(data));
  };

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  // SEND RESPONSE ONLY
  const sendResponse = () => {
    if (!response.trim()) return;
    const updated = complaints.map((item) =>
      item.id === selected.id
        ? {
            ...item,
            response: response,
          }
        : item
    );

    save(updated);

    // Notify the student who submitted the complaint
    if (selected.user) {
      fetch(`${API_BASE}/create_notification.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Complaint Response",
          message: `Your ${selected.category || "General"} complaint has received a response: "${response.slice(0, 80)}${response.length > 80 ? "..." : ""}"`,
          type: "complaint",
          target: selected.user.toLowerCase()
        }),
      }).catch(err => console.log("Notification error:", err));
    }

    setSelected(null);
    setResponse("");
  };

  // FILTER
  const filteredComplaints = complaints.filter(item =>
    item.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.message?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={`min-h-screen flex flex-col ${
      darkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900"
    }`}>
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Approve Complaints"
        subtitle="Review submitted complaints"
        icon={ClipboardList}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search complaints..."
      />

      {/* CONTENT */}
      <div className="p-6 md:p-10 max-w-4xl mx-auto w-full flex-1">
        <h2 className="text-xl font-bold mb-6">Submitted Student Complaints</h2>

        <div className="grid gap-5">
          {filteredComplaints.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">
              No complaints found matching search query.
            </p>
          ) : (
            filteredComplaints.map((item) => (
              <div
                key={item.id}
                className={`border p-6 rounded-2xl transition-all hover:shadow-md ${
                  darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200 shadow-sm"
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold text-base">{item.user}</h2>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold border ${
                    darkMode ? "bg-gray-800 text-gray-400 border-gray-700" : "bg-gray-100 text-gray-600 border-gray-200"
                  }`}>
                    {item.category}
                  </span>
                </div>

                <p className="text-sm leading-relaxed mb-4 font-semibold">{item.message}</p>

                {item.response && (
                  <div className={`p-4 rounded-xl border mb-3 ${
                    darkMode ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400" : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}>
                    <p className="text-xs font-black uppercase tracking-wider mb-1">Response sent:</p>
                    <p className="text-sm font-semibold">{item.response}</p>
                  </div>
                )}

                <button
                  onClick={() => setSelected(item)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 ${
                    darkMode ? "bg-white text-black hover:bg-gray-200" : "bg-gray-900 text-white hover:bg-gray-800"
                  }`}
                >
                  <Eye size={14} />
                  Respond
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MODAL */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className={`p-6 w-[420px] rounded-2xl shadow-2xl border ${
            darkMode ? "bg-gray-900 text-white border-gray-800" : "bg-white text-gray-900 border-gray-200"
          }`}>
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-extrabold text-lg">Send Response</h2>
              <button
                onClick={() => setSelected(null)}
                className={`p-1.5 rounded-full transition-colors ${darkMode ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm mb-4 font-semibold opacity-85 leading-relaxed">{selected.message}</p>

            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Write response..."
              rows={4}
              className={`w-full p-3 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none ${
                darkMode
                  ? "bg-gray-800 border border-gray-700 text-white placeholder:text-gray-600 focus:border-blue-500"
                  : "bg-white border border-gray-250 text-gray-900 placeholder:text-gray-400 focus:border-blue-400"
              }`}
            />

            <button
              onClick={sendResponse}
              className={`mt-4 w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] ${
                darkMode ? "bg-white text-black hover:bg-neutral-200" : "bg-gray-900 text-white hover:bg-gray-800"
              }`}
            >
              <Send size={14} />
              Send Response
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApproveComplaints;