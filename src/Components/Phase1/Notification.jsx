import React, { useEffect, useState, useRef } from "react";
import { Bell, Check, ShoppingBag, AlertCircle, MessageSquare } from "lucide-react";

const Notification = () => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || user?.data?.name || "";
  const userRole = user?.role || (user?.email ? "student" : "admin");

  const loadNotifications = () => {
    fetch("http://localhost/campus-life-hub/campus-api/config/get_notification.php")
      .then(res => res.json())
      .then(data => {
        const filtered = (data || []).filter((notif) => {
          const target = notif.target ? notif.target.toLowerCase().trim() : "";
          const msg = notif.message ? notif.message.toLowerCase() : "";
          const type = notif.type ? notif.type.toLowerCase().trim() : "";
          const name = userName ? userName.toLowerCase().trim() : "";
          const email = user?.email ? user.email.toLowerCase().trim() : "";
          const roleNormalized = userRole ? userRole.toLowerCase().trim() : "";

          // ===== ADMIN: only complaints / reports / issues =====
          if (roleNormalized === "admin") {
            // Explicitly targeted to admin
            if (target === "admin") return true;
            // Legacy records (no target) that relate to complaints
            if ((!target || target === "all") &&
                (type === "complaint" || msg.includes("complaint") || msg.includes("issue") || msg.includes("report"))) {
              return true;
            }
            // Admin should NOT see any food/order notifications
            return false;
          }

          // ===== STAFF / CAFETERIA: only orders =====
          if (roleNormalized === "staff" || roleNormalized === "cafeteria") {
            if (target === "staff" || target === "cafeteria") return true;
            // Legacy records that relate to orders
            if ((!target || target === "all") &&
                (type === "order" || msg.includes("order") || msg.includes("placed") || msg.includes("incoming"))) {
              return true;
            }
            return false;
          }

          // ===== STUDENT: only their own notifications =====
          if (roleNormalized === "student" || roleNormalized === "user") {
            // Directly targeted to this student by name or email
            if (name && target === name) return true;
            if (email && target === email) return true;
            // Broadcast to all students
            if (target === "student" || target === "user") return true;
            // Legacy records mentioning their name
            if ((!target || target === "all") && name && msg.includes(name)) return true;
            return false;
          }

          return false;
        });

        setNotifications(filtered);
      })
      .catch(err => console.log(err));
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, [userName, userRole]);

  // Click outside handling to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAsRead = (id) => {
    fetch("http://localhost/campus-life-hub/campus-api/config/mark_notification_read.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    }).then(() => loadNotifications());
  };

  const markAllAsRead = () => {
    const unread = notifications.filter(n => n.is_read == 0);
    if (unread.length === 0) return;

    Promise.all(
      unread.map(n =>
        fetch("http://localhost/campus-life-hub/campus-api/config/mark_notification_read.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: n.id })
        })
      )
    ).then(() => loadNotifications());
  };

  const unreadCount = notifications.filter(n => n.is_read == 0).length;

  const getNotificationIcon = (type, message = "") => {
    const msg = message.toLowerCase();
    if (type === "order" || msg.includes("order") || msg.includes("placed")) {
      return (
        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <ShoppingBag size={14} />
        </div>
      );
    }
    if (type === "complaint" || msg.includes("complaint") || msg.includes("issue")) {
      return (
        <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <AlertCircle size={14} />
        </div>
      );
    }
    return (
      <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-650 dark:text-indigo-400">
        <MessageSquare size={14} />
      </div>
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setOpen(!open)}
        className={`relative p-2.5 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 ${
          open
            ? "bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white"
            : "hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-500 dark:text-slate-400"
        }`}
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border border-white dark:border-slate-950"></span>
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xl shadow-slate-950/10 z-[999] max-h-[460px] overflow-y-auto flex flex-col transition-all duration-300">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800/85 flex justify-between items-center sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                  You have {unreadCount} unread messages
                </p>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Check size={11} />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-850/60">
            {notifications.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center justify-center">
                <div className="p-3.5 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600 mb-3">
                  <Bell size={24} className="opacity-45" />
                </div>
                <p className="font-extrabold text-xs text-slate-700 dark:text-slate-300">All caught up!</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-500 mt-1">No new updates right now.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markAsRead(n.id)}
                  className={`p-4 cursor-pointer transition-colors duration-200 text-left flex gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-900/40 ${
                    n.is_read == 0 ? "bg-indigo-500/[0.03] dark:bg-indigo-500/[0.015]" : ""
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {getNotificationIcon(n.type, n.message)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-1.5">
                      <p className="font-black text-xs text-slate-900 dark:text-white leading-tight truncate">
                        {n.title}
                      </p>
                      {n.is_read == 0 && (
                        <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400 mt-1" />
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {n.message}
                    </p>
                    {n.created_at && (
                      <p className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 mt-2">
                        {new Date(n.created_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notification;