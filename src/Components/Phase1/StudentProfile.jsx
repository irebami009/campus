import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  School,
  ShieldCheck,
  BadgeCheck,
  IdCard,
  Fingerprint,
  Sparkles,
  Loader2,
  AlertCircle
} from "lucide-react";
import axios from "axios";
import { motion } from "framer-motion";
import DashboardTopNav from "../DashboardTopNav";

const StudentProfile = ({ darkMode, setDarkMode }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.id;
  const userName = user?.name || "Student";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!userId) {
          setLoading(false);
          return;
        }

        const res = await axios.get(
          "http://localhost/campus-life-hub/campus-api/users/get-user.php",
          { params: { id: userId } }
        );

        if (res.data.success) {
          setProfile(res.data.data);
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.log(err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`min-h-screen flex flex-col items-center justify-center ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 size={40} className={darkMode ? "text-neutral-600" : "text-gray-400"} />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`mt-4 text-sm font-medium ${darkMode ? "text-neutral-500" : "text-gray-500"}`}
        >
          Loading your profile...
        </motion.p>
      </motion.div>
    );
  }

  if (!profile) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`min-h-screen flex flex-col items-center justify-center ${darkMode ? "bg-gray-900" : "bg-gray-50"}`}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${darkMode ? "bg-red-500/10" : "bg-red-100"}`}
        >
          <AlertCircle size={36} className="text-red-500" />
        </motion.div>
        <h3 className="text-lg font-bold text-red-500">Failed to load profile</h3>
        <p className={`text-sm mt-1 ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>Please try again later</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={`min-h-screen flex flex-col ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}
    >
      {/* NAV */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Profile"
        subtitle="Student Account Details"
        icon={User}
        showSearch={false}
      />

      {/* PROFILE */}
      <div className="p-8 md:p-10 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className={`w-full max-w-2xl p-8 md:p-10 rounded-2xl border shadow-sm transition-all duration-300 hover:shadow-xl ${
            darkMode ? "bg-gray-800 border-gray-600 hover:border-gray-500" : "bg-white border-gray-200 hover:border-gray-300"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-800"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
              className={`p-3 rounded-xl shadow-lg ${darkMode ? "bg-white text-black" : "bg-gray-900 text-white"}`}
            >
              <ShieldCheck size={22} />
            </motion.div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">My Profile</h2>
              <p className={`text-xs font-medium ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>Personal & academic information</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
              whileHover={{ x: 5 }}
              className={`flex items-center gap-4 p-4 rounded-xl transition-colors cursor-default ${
                darkMode ? "bg-gray-800/50 hover:bg-gray-700" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                <User size={18} />
              </div>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-400"}`}>Full Name</p>
                <p className="font-bold text-base mt-0.5">{profile?.name}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ x: 5 }}
              className={`flex items-center gap-4 p-4 rounded-xl transition-colors cursor-default ${
                darkMode ? "bg-gray-800/50 hover:bg-gray-700" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-neutral-400" : "bg-gray-200 text-gray-600"}`}>
                <Mail size={18} />
              </div>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-400"}`}>Email</p>
                <p className="font-bold text-base mt-0.5">{profile?.email}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 }}
              whileHover={{ x: 5 }}
              className={`flex items-center gap-4 p-4 rounded-xl transition-colors cursor-default ${
                darkMode ? "bg-gray-800/50 hover:bg-gray-700" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-700 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                <IdCard size={18} />
              </div>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-400"}`}>Matric Number</p>
                <p className="font-bold text-base mt-0.5">{profile?.matric || "Not set"}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              whileHover={{ x: 5 }}
              className={`flex items-center gap-4 p-4 rounded-xl transition-colors cursor-default ${
                darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-700 text-neutral-400" : "bg-gray-200 text-gray-600"}`}>
                <School size={18} />
              </div>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Department</p>
                <p className="font-bold text-base mt-0.5">{profile?.department || "Not set"}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55 }}
              whileHover={{ x: 5 }}
              className={`flex items-center gap-4 p-4 rounded-xl transition-colors cursor-default ${
                darkMode ? "bg-gray-800/50 hover:bg-gray-700" : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-700 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                <Fingerprint size={18} />
              </div>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Role</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <BadgeCheck size={16} className={darkMode ? "text-emerald-400" : "text-emerald-600"} />
                  <p className="font-bold text-base capitalize">{profile?.role}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className={`mt-8 pt-6 border-t text-center ${darkMode ? "border-neutral-800 text-neutral-500" : "border-gray-100 text-gray-400"}`}
          >
            <div className="flex items-center justify-center gap-2">
              <Sparkles size={14} />
              <p className="text-xs font-medium">Student profile information is managed by Campus Life Hub system</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StudentProfile;