import React, { useEffect, useState } from "react";
import {
  ClipboardList,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Filter,
  Search,
  BookOpen,
  UtensilsCrossed,
  BarChart3,
  Calendar,
  User
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";
import toast from "react-hot-toast";

const AdminReports = ({ darkMode, setDarkMode }) => {
  const [complaints, setComplaints] = useState([]);
  const [foodComplaints, setFoodComplaints] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // all, general, food, analytics
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    const storedComplaints = JSON.parse(localStorage.getItem("complaints")) || [];
    const storedFoodComplaints = JSON.parse(localStorage.getItem("foodComplaints")) || [];

    setComplaints(storedComplaints);
    setFoodComplaints(storedFoodComplaints);
  }, []);

  // Format reports for unified display
  const unifiedReports = [
    ...complaints.map(c => ({
      ...c,
      reportType: "General",
      displayCategory: c.category || "General"
    })),
    ...foodComplaints.map(f => ({
      ...f,
      reportType: "Food",
      displayCategory: f.category || "Food"
    }))
  ].sort((a, b) => new Date(b.createdAt || b.id) - new Date(a.createdAt || a.id));

  // Category statistics
  const categoriesList = ["General", "Food", "Water", "Electricity", "Internet", "Hostel", "Security"];
  const getCategoryCount = (cat) => {
    if (cat === "Food") return foodComplaints.length;
    return complaints.filter(c => c.category === cat).length;
  };

  // Status statistics
  const totalReportsCount = unifiedReports.length;
  const pendingCount = unifiedReports.filter(r => r.status === "Pending" || (!r.response && r.status !== "Resolved")).length;
  const resolvedCount = unifiedReports.filter(r => r.status === "Resolved" || r.response).length;
  const inProgressCount = unifiedReports.filter(r => r.status === "In Progress").length;

  // Search and Filter Logic
  const filteredReports = unifiedReports.filter((item) => {
    const matchesSearch =
      item.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.message?.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.displayCategory?.toLowerCase().includes(searchValue.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "Pending" && (item.status === "Pending" || (!item.response && item.status !== "Resolved"))) ||
      (statusFilter === "In Progress" && item.status === "In Progress") ||
      (statusFilter === "Resolved" && (item.status === "Resolved" || item.response));

    const matchesCategory =
      categoryFilter === "all" ||
      item.displayCategory?.toLowerCase() === categoryFilter.toLowerCase();

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "general" && item.reportType === "General") ||
      (activeTab === "food" && item.reportType === "Food");

    return matchesSearch && matchesStatus && matchesCategory && matchesTab;
  });

  // Export to CSV Function
  const exportToCSV = () => {
    if (filteredReports.length === 0) {
      toast.error("No reports found to export");
      return;
    }

    const headers = ["ID", "Reporter", "Type", "Category", "Message", "Status", "Created At", "Response"];
    const csvRows = [
      headers.join(","),
      ...filteredReports.map(item => [
        item.id,
        `"${(item.user || "").replace(/"/g, '""')}"`,
        item.reportType,
        item.displayCategory,
        `"${(item.message || "").replace(/"/g, '""')}"`,
        item.response ? "Resolved" : item.status || "Pending",
        `"${new Date(item.createdAt || item.id).toLocaleString()}"`,
        `"${(item.response || "").replace(/"/g, '""')}"`
      ].join(","))
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `campus_reports_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Reports exported successfully!");
  };

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="System Reports"
        subtitle="Aggregated activity logs"
        icon={ClipboardList}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search reports..."
      />

      {/* MAIN CONTENT */}
      <div className="p-6 md:p-10 max-w-6xl mx-auto w-full flex-1">
        
        {/* OVERALL ANALYTICS ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"}`}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-gray-400 uppercase">Total Reports</span>
              <BookOpen className="text-blue-500" size={18} />
            </div>
            <h2 className="text-3xl font-black">{totalReportsCount}</h2>
            <p className="text-[10px] text-gray-500 mt-1">General & Food reports combined</p>
          </div>

          <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"}`}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-gray-400 uppercase">Pending</span>
              <Clock className="text-yellow-500" size={18} />
            </div>
            <h2 className="text-3xl font-black">{pendingCount}</h2>
            <p className="text-[10px] text-gray-500 mt-1">Awaiting admin/staff action</p>
          </div>

          <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"}`}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-gray-400 uppercase">In Progress</span>
              <Filter className="text-blue-400" size={18} />
            </div>
            <h2 className="text-3xl font-black">{inProgressCount}</h2>
            <p className="text-[10px] text-gray-500 mt-1">Currently being addressed</p>
          </div>

          <div className={`p-5 rounded-2xl border shadow-sm ${darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"}`}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-gray-400 uppercase">Resolved</span>
              <CheckCircle className="text-green-500" size={18} />
            </div>
            <h2 className="text-3xl font-black">{resolvedCount}</h2>
            <p className="text-[10px] text-gray-500 mt-1">Resolution rate: {totalReportsCount > 0 ? Math.round((resolvedCount / totalReportsCount) * 100) : 0}%</p>
          </div>
        </div>

        {/* CONTROLS & LOGS CONTAINER */}
        <div className={`rounded-2xl border ${
          darkMode ? "bg-gray-800 border-gray-800" : "bg-white border-gray-200"
        }`}>
          {/* TAB BAR & EXPORT */}
          <div className="p-5 border-b border-gray-100 dark:border-gray-800/80 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <div className="flex border border-gray-200 dark:border-gray-700 p-1 rounded-xl w-fit">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "all"
                    ? (darkMode ? "bg-white text-black" : "bg-black text-white")
                    : (darkMode
                        ? "text-gray-400 hover:text-white hover:bg-gray-700/50"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-100")
                }`}
              >
                All Reports
              </button>
              <button
                onClick={() => setActiveTab("general")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "general"
                    ? (darkMode ? "bg-white text-black" : "bg-black text-white")
                    : (darkMode
                        ? "text-gray-400 hover:text-white hover:bg-gray-700/50"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-100")
                }`}
              >
                General
              </button>
               <button
                onClick={() => setActiveTab("food")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "food"
                    ? (darkMode ? "bg-white text-black" : "bg-black text-white")
                    : (darkMode
                        ? "text-gray-400 hover:text-white hover:bg-gray-700/50"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-100")
                }`}
              >
                Food
              </button>
               <button
                onClick={() => setActiveTab("analytics")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "analytics"
                    ? (darkMode ? "bg-white text-black" : "bg-black text-white")
                    : (darkMode
                        ? "text-gray-400 hover:text-white hover:bg-gray-700/50"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-100")
                }`}
              >
                Analytics
              </button>
            </div>

            {activeTab !== "analytics" && (
              <button
                onClick={exportToCSV}
                className={`px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all hover:scale-[1.02] border border-gray-205 dark:border-gray-800/85 ${
                  darkMode ? "bg-gray-800 hover:bg-gray-700 text-white" : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                <Download size={14} />
                Export CSV
              </button>
            )}
          </div>

          {/* ANALYTICS TAB CONTENT */}
          {activeTab === "analytics" ? (
            <div className="p-6">
              <h3 className="font-bold text-base mb-6 flex items-center gap-2">
                <BarChart3 size={18} className="text-emerald-500" />
                Category Breakdown Analysis
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Visual statistics progress bars */}
                <div className="space-y-6">
                  {categoriesList.map(cat => {
                    const count = getCategoryCount(cat);
                    const percentage = totalReportsCount > 0 ? Math.round((count / totalReportsCount) * 100) : 0;
                    return (
                      <div key={cat}>
                        <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                          <span className="flex items-center gap-1.5">
                            {cat === "Food" ? <UtensilsCrossed size={12} className="text-rose-500" /> : <ClipboardList size={12} className="text-blue-500" />}
                            {cat}
                          </span>
                          <span className="text-gray-500">{count} reports ({percentage}%)</span>
                        </div>
                        <div className={`h-2.5 w-full rounded-full overflow-hidden ${
                          darkMode ? "bg-gray-800" : "bg-gray-100"
                        }`}>
                          <div
                            className={`h-full rounded-full ${
                              cat === "Food" ? "bg-rose-500" : "bg-blue-500"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Summaries info block */}
                <div className={`p-6 rounded-2xl border ${
                  darkMode ? "bg-gray-900/50 border-gray-800" : "bg-gray-50/50 border-gray-150"
                }`}>
                  <h4 className="font-extrabold text-sm mb-4">Quick Insights</h4>
                  <div className="space-y-3.5 text-xs font-semibold">
                    <div className="flex justify-between border-b pb-2 dark:border-gray-805">
                      <span className="text-gray-500">Student General Reports</span>
                      <span>{complaints.length}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2 dark:border-gray-805">
                      <span className="text-gray-500">Cafeteria Food Complaints</span>
                      <span>{foodComplaints.length}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2 dark:border-gray-805">
                      <span className="text-gray-500">Awaiting Resolution</span>
                      <span className="text-yellow-500">{pendingCount}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2 dark:border-gray-805">
                      <span className="text-gray-500">In Progress Updates</span>
                      <span className="text-blue-400">{inProgressCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Overall Solution Efficiency</span>
                      <span className="text-emerald-500">
                        {totalReportsCount > 0 ? ((resolvedCount / totalReportsCount) * 100).toFixed(1) : 0}% Resolved
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // LOGS GRID / TABLE
            <div>
              {/* FILTERS TOOLBAR */}
              <div className="p-5 border-b border-gray-100 dark:border-gray-800/80 flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 shrink-0">
                  <Filter size={14} />
                  Filters:
                </div>

                {/* Status selector */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={`px-3 py-2 text-xs rounded-xl border font-bold focus:outline-none ${
                    darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200"
                  }`}
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>

                {/* Category selector */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className={`px-3 py-2 text-xs rounded-xl border font-bold focus:outline-none ${
                    darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200"
                  }`}
                >
                  <option value="all">All Categories</option>
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* LIST */}
              {filteredReports.length === 0 ? (
                <div className="text-center py-24">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    darkMode ? "bg-gray-800" : "bg-gray-150"
                  }`}>
                    <AlertTriangle size={24} className="text-gray-400" />
                  </div>
                  <h3 className="font-bold text-base mb-1">No reports match the selection</h3>
                  <p className="text-xs text-gray-500">Try adjusting your filters or search query.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800/80">
                  {filteredReports.map((item) => {
                    const isResolved = item.response || item.status === "Resolved";
                    const isPending = !isResolved && (item.status === "Pending" || !item.response);
                    const isInProgress = item.status === "In Progress";

                    return (
                      <div key={item.id} className="p-6 text-left hover:bg-gray-50/30 dark:hover:bg-gray-800/10 transition">
                        {/* Title line */}
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                              darkMode ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-600"
                            }`}>
                              {item.user?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-sm">{item.user}</h4>
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase tracking-wider ${
                                  item.reportType === "Food"
                                    ? "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                    : "bg-blue-500/10 text-blue-500 border-blue-500/20"
                                }`}>
                                  {item.reportType}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-400 font-semibold">
                                <Calendar size={10} />
                                <span>{new Date(item.createdAt || item.id).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>

                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-extrabold rounded-full border ${
                            isResolved
                              ? (darkMode ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-700 border-emerald-200")
                              : isInProgress
                              ? (darkMode ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-blue-50 text-blue-700 border-blue-200")
                              : (darkMode ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-amber-50 text-amber-700 border-amber-200")
                          }`}>
                            {isResolved ? <CheckCircle size={10} /> : isInProgress ? <Clock size={10} /> : <AlertTriangle size={10} />}
                            {isResolved ? "Resolved" : isInProgress ? "In Progress" : "Pending"}
                          </span>
                        </div>

                        {/* Category badge */}
                        <div className="mb-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                            darkMode
                              ? "bg-gray-800 text-gray-400 border-gray-700"
                              : "bg-gray-50 text-gray-655 border-gray-200"
                          }`}>
                            {item.displayCategory}
                          </span>
                        </div>

                        {/* Message box */}
                        <p className={`text-xs leading-relaxed font-semibold pl-1.5 border-l-2 ${
                          darkMode ? "border-gray-700 text-gray-300" : "border-gray-250 text-gray-650"
                        }`}>
                          {item.message}
                        </p>

                        {/* Response if present */}
                        {item.response && (
                          <div className={`mt-4 p-4 rounded-xl border ${
                            darkMode
                              ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-450"
                              : "bg-emerald-50 border-emerald-150 text-emerald-800"
                          }`}>
                            <p className="text-[10px] font-black uppercase tracking-wider mb-1">Response:</p>
                            <p className="text-xs font-semibold leading-relaxed">{item.response}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
