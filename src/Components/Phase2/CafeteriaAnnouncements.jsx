import React, { useEffect, useState } from "react";
import { Megaphone, Send, Trash2, Calendar, User, Search, Bell } from "lucide-react";
import toast from "react-hot-toast";
import DashboardTopNav from "../DashboardTopNav";

const CafeteriaAnnouncements = ({ darkMode, setDarkMode }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Cafeteria Staff";

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  const fetchAnnouncements = () => {
    setLoading(true);
    fetch(`${API_BASE}/get_announcements.php`)
      .then((res) => res.json())
      .then((data) => {
        setAnnouncements(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Error fetching announcements:", err);
        toast.error("Failed to load announcements");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handlePost = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    fetch(`${API_BASE}/create_announcement.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        message: message.trim(),
        created_by: userName
      })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Announcement posted successfully!");
          setTitle("");
          setMessage("");
          fetchAnnouncements();

          // Send notification to all students about the new announcement
          fetch(`${API_BASE}/create_notification.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: "New Cafeteria Announcement 📢",
              message: `${title.trim()}: "${message.trim().slice(0, 60)}${message.length > 60 ? "..." : ""}"`,
              type: "info",
              target: "student"
            })
          }).catch(err => console.error("Notification trigger error:", err));

        } else {
          toast.error(data.message || "Failed to post announcement");
        }
      })
      .catch((err) => {
        console.error("Error posting announcement:", err);
        toast.error("Network error. Please try again.");
      })
      .finally(() => setSubmitting(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;

    fetch(`${API_BASE}/delete_announcement.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Announcement deleted");
          fetchAnnouncements();
        } else {
          toast.error(data.error || "Failed to delete announcement");
        }
      })
      .catch((err) => {
        console.error("Error deleting announcement:", err);
        toast.error("Network error. Please try again.");
      });
  };

  const filtered = announcements.filter((item) =>
    item.title?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.message?.toLowerCase().includes(searchValue.toLowerCase()) ||
    item.created_by?.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? "bg-neutral-950 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Cafeteria Announcements"
        subtitle="Manage cafeteria broadcasts"
        icon={Bell}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search announcements..."
      />

      {/* CONTENT */}
      <div className="p-6 md:p-10 max-w-6xl mx-auto w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: COMPOSER FORM */}
          <div className="lg:col-span-5">
            <div className={`rounded-2xl p-6 border shadow-sm sticky top-24 ${
              darkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-gray-200"
            }`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2.5 rounded-xl ${darkMode ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                  <Megaphone size={20} />
                </div>
                <h2 className="font-extrabold text-lg">New Broadcast</h2>
              </div>

              <form onSubmit={handlePost} className="space-y-5">
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                    darkMode ? "text-neutral-400" : "text-gray-500"
                  }`}>
                    Announcement Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Special Weekend Menu 🍲"
                    className={`w-full rounded-xl px-4 py-3 text-sm transition focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                      darkMode
                        ? "bg-neutral-800 border border-neutral-700 text-white placeholder:text-neutral-650 focus:border-emerald-500"
                        : "bg-white border border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-emerald-400"
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                    darkMode ? "text-neutral-400" : "text-gray-500"
                  }`}>
                    Broadcast Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write detailed announcements here..."
                    rows={6}
                    className={`w-full rounded-xl px-4 py-3 text-sm transition focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none ${
                      darkMode
                        ? "bg-neutral-800 border border-neutral-700 text-white placeholder:text-neutral-650 focus:border-emerald-500"
                        : "bg-white border border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-emerald-400"
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 ${
                    darkMode ? "bg-white text-black hover:bg-neutral-200" : "bg-black text-white hover:bg-gray-800"
                  }`}
                >
                  <Send size={15} />
                  {submitting ? "Publishing..." : "Publish Announcement"}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: LIST OF BROADCASTS */}
          <div className="lg:col-span-7">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Active Broadcasts</h2>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                darkMode ? "bg-neutral-800 text-neutral-400" : "bg-gray-100 text-gray-650"
              }`}>
                {filtered.length} Total
              </span>
            </div>

            {loading && announcements.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-sm text-gray-500">Loading broadcasts...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-24 border border-dashed rounded-2xl p-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  darkMode ? "bg-neutral-900" : "bg-gray-100"
                }`}>
                  <Megaphone size={24} className="text-gray-400" />
                </div>
                <h3 className="font-bold text-base mb-1">No Broadcasts Found</h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">
                  {searchValue ? "No active broadcasts match your search query." : "Post an announcement to broadcast it to all students on campus."}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-5 border shadow-sm transition hover:shadow-md ${
                      darkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-gray-200"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-extrabold text-base leading-snug">{item.title}</h3>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className={`p-1.5 rounded-lg transition-colors text-red-500 hover:bg-red-500/10`}
                        title="Delete Announcement"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <p className={`text-sm leading-relaxed mb-4 whitespace-pre-wrap font-medium ${
                      darkMode ? "text-neutral-350" : "text-gray-650"
                    }`}>
                      {item.message}
                    </p>

                    <div className="flex flex-wrap gap-4 items-center pt-3 border-t border-gray-100 dark:border-neutral-800/80 text-[11px] text-gray-400 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <User size={12} />
                        <span>{item.created_by}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} />
                        <span>{new Date(item.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default CafeteriaAnnouncements;
