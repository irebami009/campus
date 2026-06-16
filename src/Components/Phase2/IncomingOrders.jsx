import { useEffect, useState } from "react";
import {
  CheckCircle,
  Inbox,
  Package,
  Calendar,
  Clock,
  Sun,
  Moon,
  Receipt,
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";
import Pagination from "../Pagination";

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

const IncomingOrders = ({ darkMode, setDarkMode }) => {
  const [orders, setOrders] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || user?.data?.name || "Student";

  // ================= LOAD ORDERS =================
  const loadOrders = () => {
    fetch("http://localhost/campus-life-hub/campus-api/config/get_orders.php")
      .then((res) => res.json())
      .then((data) => setOrders(data || []))
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ================= MARK READY =================
  const markReady = async (id) => {
    try {
      const res = await fetch(
        "http://localhost/campus-life-hub/campus-api/config/update_order_status.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            status: "Ready",
          }),
        }
      );

      const data = await res.json();
      if (!data.success) return;

      loadOrders();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= FILTER & PAGINATION =================
  const filteredOrders = orders.filter(order =>
    order.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    order.items?.some(item => item.name?.toLowerCase().includes(searchValue.toLowerCase())) ||
    String(order.id).includes(searchValue)
  );

  const paginatedOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className={darkMode ? "bg-slate-800 text-slate-100 min-h-screen flex flex-col" : "bg-slate-50 text-slate-800 min-h-screen flex flex-col"}>

      {/* ================= NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Campus Life Hub"
        subtitle="Incoming Orders Manager"
        icon={Inbox}
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(1);
        }}
        searchPlaceholder="Search incoming orders..."
      />

      {/* ================= BODY ================= */}
      <div className="p-6 md:p-10 max-w-4xl mx-auto w-full flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Active Queue</h2>
              <p className="text-xs text-gray-500 font-semibold mt-1">Ready orders to notify students for collection</p>
            </div>
            {filteredOrders.length > 0 && (
              <span className={`text-xs font-bold px-2.5 py-1.5 rounded-full ${
                darkMode ? "bg-slate-900 text-slate-400" : "bg-white border text-slate-600 shadow-sm"
              }`}>
                {filteredOrders.length} pending
              </span>
            )}
          </div>

          {filteredOrders.length === 0 ? (
            <div className={`text-center py-20 rounded-3xl border-2 border-dashed ${
              darkMode ? "border-slate-700 text-slate-500" : "border-slate-200 text-slate-400"
            }`}>
              <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                darkMode ? "bg-slate-900" : "bg-slate-100"
              }`}>
                <Package size={24} className="opacity-50 text-slate-500" />
              </div>
              <p className="font-bold text-base">No incoming orders found</p>
              <p className="text-xs mt-1 opacity-70">
                {searchValue ? "Try a different search query" : "Orders will appear here when placed by students"}
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {paginatedOrders.map((order) => (
                <div
                  key={order.id}
                  className={`border rounded-2xl p-6 shadow-sm transition-all duration-300 hover:shadow-md ${
                    darkMode ? "bg-slate-900/40 border-slate-700/60" : "bg-white border-slate-200/80"
                  }`}
                >
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        darkMode ? "bg-slate-800 text-slate-200" : "bg-slate-900 text-white"
                      }`}>
                        {order.user?.charAt(0)?.toUpperCase()}
                      </div>

                      <div>
                        <h2 className="font-extrabold text-base tracking-tight">{order.user}</h2>
                        <div className="text-[10px] text-gray-400 font-semibold flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Receipt size={11} />
                            Order #{order.id}
                          </span>
                          <span className="opacity-40">•</span>
                          <span className="flex items-center gap-1">
                            <Calendar size={11} />
                            {formatRelativeTime(order.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 text-[11px] rounded-full border font-bold flex items-center gap-1.5 ${
                      darkMode ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}>
                      <Clock size={11} />
                      {order.status || "Pending"}
                    </span>
                  </div>

                  {/* ITEMS */}
                  <div className={`border-t border-b py-4 space-y-3 ${
                    darkMode ? "border-slate-800" : "border-slate-100"
                  }`}>
                    {(order.items || []).map((item, i) => (
                      <div key={i} className="flex justify-between gap-3 text-xs font-semibold">
                        <span>
                          <span>{item.name} <span className="opacity-60">x{item.qty}</span></span>
                          {item.addOns?.length > 0 && (
                            <span className={`block text-[10px] font-bold ${
                              darkMode ? "text-indigo-400" : "text-indigo-700"
                            }`}>
                              + {formatAddOns(item.addOns)}
                            </span>
                          )}
                        </span>
                        <span className="font-extrabold text-sm">₦{getItemLineTotal(item).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {/* TOTAL */}
                  <div className="flex justify-between mt-4 items-center">
                    <span className="text-xs font-semibold text-gray-500">Total</span>
                    <span className="font-extrabold text-lg text-emerald-600 dark:text-emerald-400">₦{order.total}</span>
                  </div>

                  {/* ACTION */}
                  <div className="mt-5">
                    <button
                      onClick={() => markReady(order.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-transform active:scale-95 shadow-sm"
                    >
                      <CheckCircle size={14} />
                      Mark Ready
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          <Pagination
            page={page}
            totalItems={filteredOrders.length}
            pageSize={pageSize}
            onPageChange={(p) => setPage(p)}
            darkMode={darkMode}
            label="orders"
          />
        </div>
      </div>
    </div>
  );
};

export default IncomingOrders;
