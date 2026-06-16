import { useEffect, useState } from "react";
import {
  CheckCircle,
  Flame,
  Package,
  Receipt,
  Calendar,
  ChefHat,
  Timer,
  TrendingUp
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

const OrdersInProgress = ({ darkMode, setDarkMode }) => {
  const [orders, setOrders] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  const API = "http://localhost/campus-life-hub/campus-api/config";

  const loadOrders = async () => {
    try {
      const res = await fetch(`${API}/get_orders.php`);
      const data = await res.json();
      const inProgress = (data || []).filter(
        (order) => order.status === "Preparing"
      );
      setOrders(inProgress);
    } catch (err) {
      console.log("Error loading orders:", err);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const markReady = async (id) => {
    try {
      const res = await fetch(`${API}/update_order_status.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status: "Ready",
        }),
      });

      const result = await res.json();

      if (result.success || result.status === "success") {
        loadOrders();
      } else {
        console.log("Update failed:", result);
      }
    } catch (err) {
      console.log("Error updating order:", err);
    }
  };

  // ================= SEARCH FILTER =================
  const filteredOrders = orders.filter(order =>
    order.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    order.items?.some(item => item.name?.toLowerCase().includes(searchValue.toLowerCase())) ||
    String(order.id).includes(searchValue)
  );

  const totalValue = filteredOrders.reduce(
    (sum, order) => sum + (Number(order.total) || 0),
    0
  );

  const totalItems = filteredOrders.reduce(
    (sum, order) => sum + (order.items?.length || 0),
    0
  );

  return (
    <div className={`min-h-screen flex flex-col ${
      darkMode ? "bg-slate-800 text-slate-100" : "bg-slate-50 text-slate-800"
    }`}>
      {/* NAVBAR */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Orders In Progress"
        subtitle="Currently preparing in kitchen"
        icon={Flame}
        searchValue={searchValue}
        onSearchChange={(val) => setSearchValue(val)}
        searchPlaceholder="Search cooking orders..."
      />

      <div className="p-6 md:p-10 max-w-4xl mx-auto w-full flex-1">
        {/* STATS */}
        {filteredOrders.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-200 shadow-sm"
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                darkMode ? "bg-slate-800 text-blue-400" : "bg-blue-50 text-blue-600"
              }`}>
                <Package size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{filteredOrders.length}</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Active Orders
                </p>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-200 shadow-sm"
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                darkMode ? "bg-slate-800 text-amber-400" : "bg-amber-50 text-amber-600"
              }`}>
                <TrendingUp size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">
                  ₦{totalValue.toLocaleString()}
                </p>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  In Progress Value
                </p>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-200 shadow-sm"
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                darkMode ? "bg-slate-800 text-emerald-400" : "bg-emerald-50 text-emerald-600"
              }`}>
                <Receipt size={22} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">{totalItems}</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Items Cooking
                </p>
              </div>
            </div>
          </div>
        )}

        {/* EMPTY */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-24 max-w-md mx-auto">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
              darkMode ? "bg-slate-900 text-slate-600" : "bg-gray-200 text-gray-400"
            }`}>
              <ChefHat size={36} />
            </div>
            <h3 className="text-lg font-bold mb-2">
              Kitchen is clear
            </h3>
            <p className="text-gray-500 text-sm">
              {searchValue ? "No active orders match your search query." : "No orders are currently being prepared. New orders will appear here once marked as 'Preparing'."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className={`border rounded-2xl p-6 transition-all duration-300 group ${
                  darkMode ? "bg-slate-900/40 border-slate-800 hover:border-slate-700" : "bg-white border-gray-200 shadow-sm hover:shadow-lg hover:border-gray-300"
                }`}
              >
                {/* TOP */}
                <div className="flex justify-between items-start mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm animate-pulse">
                      {order.user?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-bold text-lg">{order.user}</h2>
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

                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border ${
                    darkMode ? "bg-blue-950/20 text-blue-400 border-blue-900/50" : "bg-blue-50 text-blue-700 border-blue-200"
                  }`}>
                    <Timer size={14} className="text-blue-600 animate-spin" />
                    In Progress
                  </span>
                </div>

                {/* ITEMS */}
                <div className={`border-t border-b py-4 space-y-3 ${
                  darkMode ? "border-slate-800" : "border-gray-100"
                }`}>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    <Receipt size={12} />
                    Order Items
                  </div>

                  {(order.items || []).map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className={`flex items-center gap-2 ${darkMode ? "text-slate-300" : "text-gray-700"}`}>
                        <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                          darkMode ? "bg-slate-800 text-slate-400" : "bg-gray-100 text-gray-600"
                        }`}>
                          {item.qty}
                        </span>
                        <span>
                          <span className="font-semibold">{item.name}</span>
                          {item.addOns?.length > 0 && (
                            <span className={`block text-xs font-bold ${
                              darkMode ? "text-indigo-400" : "text-indigo-700"
                            }`}>
                              + {formatAddOns(item.addOns)}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="font-extrabold text-sm">
                        ₦{getItemLineTotal(item).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* TOTAL */}
                <div className="flex justify-between items-center mt-4 pt-2">
                  <span className="text-sm font-medium text-gray-500">
                    Total Amount
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    ₦{order.total}
                  </span>
                </div>

                {/* ACTION */}
                <div className={`flex gap-3 mt-5 pt-4 border-t ${darkMode ? "border-slate-800" : "border-gray-100"}`}>
                  <button
                    onClick={() => markReady(order.id)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <CheckCircle size={16} />
                    Mark Ready
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersInProgress;
