import { Bell, ChefHat, Moon, Search, Sun, X } from "lucide-react";
import Notification from "./Phase1/Notification";

const DashboardTopNav = ({
  darkMode,
  setDarkMode,
  title = "Campus Life Hub",
  subtitle = "Dashboard",
  userName,
  userRole,
  icon: Icon = ChefHat,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search",
  showSearch = true,
  showNotifications = true
}) => {
  // Dynamic user fallback from localStorage
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const displayUserName = userName || storedUser?.name || storedUser?.data?.name || "User";
  const displayUserRole = userRole || storedUser?.role || (storedUser?.email ? "Student" : "Active");

  const canSearch = showSearch && typeof onSearchChange === "function";

  return (
    <header
      className={`sticky top-0 z-50 border-b px-4 py-3.5 backdrop-blur-xl transition-all duration-300 ${
        darkMode
          ? "border-slate-800/80 bg-slate-950/80 text-white shadow-lg shadow-slate-950/20"
          : "border-slate-200/85 bg-white/80 text-slate-900 shadow-sm"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Title and Icon */}
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-md transition-all duration-300 hover:scale-105 ${
              darkMode
                ? "bg-slate-800 text-teal-400 border border-slate-700/50"
                : "bg-slate-900 text-white"
            }`}
          >
            <Icon size={20} className="animate-pulse" />
          </div>

          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-tight truncate">
              {title}
            </h1>
            <p
              className={`text-xs font-semibold truncate ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {subtitle}
            </p>
          </div>
        </div>

        {/* Action Controls & User Section */}
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          {/* Search bar */}
          {canSearch && (
            <div className="relative flex-1 max-w-xs sm:max-w-md">
              <label
                className={`flex h-10 items-center gap-2 rounded-xl border px-3 transition-all duration-300 focus-within:ring-2 focus-within:ring-offset-2 ${
                  darkMode
                    ? "border-slate-800 bg-slate-900/60 text-white focus-within:border-slate-700 focus-within:ring-slate-800 focus-within:ring-offset-slate-950"
                    : "border-slate-200 bg-slate-50 text-slate-950 focus-within:border-slate-900 focus-within:ring-slate-200 focus-within:ring-offset-white"
                }`}
              >
                <Search
                  size={16}
                  className={`transition-colors duration-200 ${
                    darkMode ? "text-slate-500" : "text-slate-400"
                  }`}
                />
                <input
                  value={searchValue}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder={searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
                  type="search"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 ${
                      darkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-200 text-slate-500"
                    }`}
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </label>
            </div>
          )}

          {/* Theme toggler, Notifications, Profile */}
          <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
            <div className="flex items-center gap-1.5">
              {showNotifications ? (
                <div className="transition-transform duration-300 hover:scale-105">
                  <Notification />
                </div>
              ) : (
                <button
                  type="button"
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all duration-200 ${
                    darkMode ? "hover:bg-slate-900 text-slate-400" : "hover:bg-slate-100 text-slate-600"
                  }`}
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all duration-300 hover:scale-110 ${
                  darkMode
                    ? "bg-slate-900 text-amber-300 border border-slate-800"
                    : "bg-slate-100 text-slate-700"
                }`}
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            </div>

            {/* Profile Info Card */}
            <div
              className={`flex items-center gap-2.5 border-l pl-3 transition-colors duration-300 ${
                darkMode ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-md transition-transform duration-300 hover:rotate-12 ${
                  darkMode
                    ? "bg-gradient-to-tr from-indigo-500 to-purple-500 text-white"
                    : "bg-slate-950 text-white"
                }`}
              >
                {displayUserName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden min-w-0 sm:block text-left">
                <p className="max-w-28 truncate text-xs font-black leading-tight">
                  {displayUserName}
                </p>
                <p
                  className={`truncate text-[10px] font-bold uppercase tracking-wider ${
                    darkMode ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  {displayUserRole}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardTopNav;
