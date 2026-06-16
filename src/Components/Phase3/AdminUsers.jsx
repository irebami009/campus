import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Eye,
  Users,
  X,
  ShieldCheck,
  Mail,
  Hash,
  School,
  Fingerprint,
  Loader2,
  UserCircle,
  Crown
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const AdminUsers = ({ darkMode, setDarkMode }) => {
  const [users, setUsers] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // ================= FETCH USERS =================
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        "http://localhost/campus-life-hub/campus-api/users/get-users.php"
      );

      if (res.data.success) {
        const sorted = res.data.data.sort((a, b) => b.id - a.id);
        setUsers(sorted);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.log(err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // ================= FILTER =================
  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(searchValue.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchValue.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div
      className={`min-h-screen flex flex-col ${
        darkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Manage Users"
        subtitle="Registered students & staff accounts"
        icon={Users}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search users by name, email or role..."
      />

      <div className="p-6 md:p-10 max-w-5xl mx-auto w-full flex-1">
        {/* LOADING */}
        {loading && (
          <div className="flex items-center gap-3 mb-4">
            <Loader2 size={18} className="animate-spin text-gray-400" />
            <p className={`text-sm font-medium ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
              Loading users...
            </p>
          </div>
        )}

        {/* TABLE */}
        <div className={`overflow-hidden rounded-2xl border shadow-sm ${
          darkMode ? "border-gray-800" : "border-gray-200"
        }`}>
          <table className="w-full border-collapse">
            <thead className={darkMode ? "bg-gray-900" : "bg-gray-100"}>
              <tr>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Name</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Email</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Role</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-12 text-center text-sm text-gray-500">
                    No users found matching search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className={`border-t transition-colors duration-200 ${
                    darkMode
                      ? "border-gray-800 hover:bg-gray-800/50"
                      : "border-gray-100 hover:bg-gray-50"
                  }`}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                          darkMode ? "bg-gray-850 text-gray-300" : "bg-gray-250 text-gray-650"
                        }`}>
                          {user.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="font-bold text-sm">{user.name}</span>
                      </div>
                    </td>

                    <td className="p-4 text-sm font-semibold text-gray-500">
                      {user.email}
                    </td>

                    <td className="p-4 text-sm font-bold">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold border ${
                        user.role === "admin"
                          ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900"
                          : user.role === "staff"
                          ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900"
                      }`}>
                        {user.role}
                      </span>
                    </td>

                    {/* ACTION */}
                    <td className="p-4">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setOpen(true);
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 hover:scale-105 active:scale-95 ${
                          darkMode
                            ? "bg-white text-black hover:bg-gray-200"
                            : "bg-gray-900 text-white hover:bg-gray-800"
                        }`}
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {open && selectedUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div
            className={`w-[440px] p-8 rounded-2xl shadow-2xl ${
              darkMode ? "bg-gray-900 text-white border border-gray-800" : "bg-white text-gray-900 border border-gray-200"
            }`}
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${darkMode ? "bg-white text-black" : "bg-gray-900 text-white"}`}>
                  <UserCircle size={20} />
                </div>
                <h2 className="text-xl font-extrabold tracking-tight">
                  User Details
                </h2>
              </div>
              <button
                onClick={() => setOpen(false)}
                className={`p-2 rounded-full transition-colors ${darkMode ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? "bg-gray-850" : "bg-gray-50"}`}>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                  <UserCircle size={18} />
                </div>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Full Name</p>
                  <p className="font-bold text-sm mt-0.5">{selectedUser.name}</p>
                </div>
              </div>

              <div className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? "bg-gray-850" : "bg-gray-50"}`}>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                  <Mail size={18} />
                </div>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Email</p>
                  <p className="font-bold text-sm mt-0.5">{selectedUser.email}</p>
                </div>
              </div>

              <div className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? "bg-gray-850" : "bg-gray-50"}`}>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                  <Hash size={18} />
                </div>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Matric Number</p>
                  <p className="font-bold text-sm mt-0.5">{selectedUser.matric || "Not set"}</p>
                </div>
              </div>

              <div className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? "bg-gray-850" : "bg-gray-50"}`}>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                  <School size={18} />
                </div>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Department</p>
                  <p className="font-bold text-sm mt-0.5">{selectedUser.department || "Not set"}</p>
                </div>
              </div>

              <div className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? "bg-gray-850" : "bg-gray-50"}`}>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                  <Crown size={18} />
                </div>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-gray-500" : "text-gray-400"}`}>Role</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <ShieldCheck size={14} className={darkMode ? "text-emerald-400" : "text-emerald-600"} />
                    <p className="font-bold text-sm capitalize">{selectedUser.role}</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              className={`mt-6 w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                darkMode
                  ? "bg-white text-black hover:bg-gray-200"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;