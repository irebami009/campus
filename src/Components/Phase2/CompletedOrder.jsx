import { useEffect, useState } from "react";
import {
  CheckCircle,
  ClipboardCheck,
  Package,
  Receipt,
  Calendar,
  TrendingUp,
  Award
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";

const getAddOnsTotal = (addOns = []) =>
  addOns.reduce((sum, addOn) => sum + (Number(addOn.price) || 0), 0);

const getItemUnitPrice = (item) =>
  (Number(item.price) || 0) + getAddOnsTotal(item.addOns);

const getItemLineTotal = (item) =>
  getItemUnitPrice(item) * (Number(item.qty) || 0);

const formatAddOns = (addOns = []) =>
  addOns.map((addOn) => addOn.name).join(", ");

const formatRelativeTime = (dateString) => {
  if (!dateString) return "No date";
  const now = new Date();
  const past = new Date(dateString.replace(/-/g, "/"));
  const diffMs = now - past;
  if (isNaN(diffMs)) return dateString;

  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHrs = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffSecs < 60) {
    return "just now";
  } else if (diffMins < 60) {
    return `${diffMins} ${diffMins === 1 ? "min" : "mins"} ago`;
  } else if (diffHrs < 24) {
    return `${diffHrs} ${diffHrs === 1 ? "hr" : "hrs"} ago`;
  } else if (diffDays === 1) {
    return "yesterday";
  } else if (diffDays < 30) {
    return `${diffDays} days ago`;
  } else {
    const diffMonths = Math.floor(diffDays / 30);
    return `${diffMonths} ${diffMonths === 1 ? "month" : "months"} ago`;
  }
};

const CompletedOrders = ({ darkMode, setDarkMode }) => {
  const [orders, setOrders] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/get_orders.php`);
      const data = await res.json();
      const completed = (data || [])
        .filter(order => order.status === "Completed")
        .reverse();
      setOrders(completed);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ================= SEARCH FILTER =================
  const filteredOrders = orders.filter(order =>
    order.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    order.items?.some(item => item.name?.toLowerCase().includes(searchValue.toLowerCase())) ||
    String(order.id).includes(searchValue)
  );

  const totalRevenue = filteredOrders.reduce(
    (sum, order) => sum + (Number(order.total) || 0),
    0
  );

  const totalItems = filteredOrders.reduce(
    (sum, order) => sum + (order.items?.length || 0),
    0
  );

  return (
    <div
      className={`min-h-screen flex flex-col ${
        darkMode ? "bg-neutral-950 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Completed Orders"
        subtitle="Successfully delivered dining orders"
        icon={ClipboardCheck}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search completed orders..."
      />

      <div className="p-6 md:p-10 max-w-4xl mx-auto w-full flex-1">
        {/* STATS BAR */}
        {filteredOrders.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
              darkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-gray-200 shadow-sm"
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                darkMode ? "bg-emerald-500/10" : "bg-emerald-50"
              }`}>
                <Package size={22} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{filteredOrders.length}</p>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>Orders</p>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
              darkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-gray-200 shadow-sm"
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                darkMode ? "bg-blue-500/10" : "bg-blue-50"
              }`}>
                <TrendingUp size={22} className="text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-extrabold">₦{totalRevenue.toLocaleString()}</p>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>Revenue</p>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
              darkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-gray-200 shadow-sm"
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                darkMode ? "bg-amber-500/10" : "bg-amber-50"
              }`}>
                <Receipt size={22} className="text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{totalItems}</p>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>Items Sold</p>
              </div>
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-24 max-w-md mx-auto">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
              darkMode ? "bg-neutral-800" : "bg-gray-200"
            }`}>
              <Award size={36} className={darkMode ? "text-neutral-600" : "text-gray-400"} />
            </div>
            <h3 className="text-lg font-bold mb-2">No completed orders yet</h3>
            <p className={`text-sm ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>
              {searchValue ? "No completed orders match your search." : "Completed orders will appear here once they are marked as done."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className={`rounded-2xl border p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${
                  darkMode
                    ? "bg-neutral-900 border-neutral-800 hover:border-neutral-600"
                    : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"
                }`}
              >
                {/* TOP */}
                <div className="flex justify-between items-start mb-5">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      darkMode ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {order.user?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-bold text-lg">
                        {order.user}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-400 mt-0.5 font-semibold">
                        <span className="flex items-center gap-1">
                          <Receipt size={12} />
                          Order #{order.id}
                        </span>
                        <span className="opacity-40">•</span>
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {formatRelativeTime(order.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                    <CheckCircle size={14} />
                    Completed
                  </span>
                </div>

                {/* ITEMS */}
                <div className={`border-t border-b py-4 space-y-3 ${
                  darkMode ? "border-neutral-800" : "border-gray-100"
                }`}>
                  <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2 ${
                    darkMode ? "text-neutral-500" : "text-gray-400"
                  }`}>
                    <Receipt size={12} />
                    Order Items
                  </div>
                  {(order.items || []).map((item, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                          darkMode ? "bg-neutral-800 text-neutral-300" : "bg-gray-100 text-gray-600"
                        }`}>
                          {item.qty}
                        </span>
                        <span>
                          <span className="font-medium">{item.name}</span>
                          {item.addOns?.length > 0 && (
                            <span className={`block text-xs font-semibold ${
                              darkMode ? "text-indigo-300" : "text-indigo-700"
                            }`}>
                              {formatAddOns(item.addOns)}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="font-semibold text-sm">₦{getItemLineTotal(item).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                {/* TOTAL */}
                <div className="flex justify-between items-center mt-4 pt-2">
                  <span className={`text-sm font-medium ${darkMode ? "text-neutral-500" : "text-gray-500"}`}>Total Amount</span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">₦{order.total}</span>
                </div>

                {/* FOOTER INFO */}
                <div className={`mt-4 p-3 rounded-xl flex items-center gap-2 text-xs font-bold ${
                  darkMode ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-700"
                }`}>
                  <CheckCircle size={14} />
                  Order completed and successfully delivered
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompletedOrders;
