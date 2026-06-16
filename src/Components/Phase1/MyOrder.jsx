import { useEffect, useState } from "react";
import {
  Clock,
  CheckCircle,
  Package,
  Calendar,
  Utensils,
  Bell,
  Moon,
  Sun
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

const MyOrders = ({ darkMode, setDarkMode }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || "Student";

  const [orders, setOrders] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // ================= LIVE LOAD (FIXED TO BACKEND) =================
  useEffect(() => {
    const loadOrders = () => {
      fetch("http://localhost/campus-life-hub/campus-api/config/get_orders.php")
        .then(res => res.json())
        .then(data => {
          const myOrders = (data || [])
            .filter((order) => order.user === userName)
            .sort((a, b) => b.id - a.id);

          setOrders(myOrders);
        })
        .catch(err => console.log(err));
    };

    loadOrders(); // initial load

    const interval = setInterval(loadOrders, 2000);

    return () => clearInterval(interval);
  }, [userName]);

  // ================= STATUS STYLE =================
  const getStatusStyle = (status) => {
    switch (status) {
      case "Ready":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/50";
      case "Preparing":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50";
      case "Paid":
        return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/50";
      case "Completed":
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/50";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Ready":
        return <CheckCircle size={13} className="text-emerald-600 dark:text-emerald-400 animate-bounce" />;
      case "Preparing":
        return <Clock size={13} className="text-blue-600 dark:text-blue-400 animate-spin" />;
      case "Paid":
        return <CheckCircle size={13} className="text-indigo-600 dark:text-indigo-400" />;
      case "Completed":
        return <CheckCircle size={13} className="text-slate-600 dark:text-slate-400" />;
      default:
        return <Clock size={13} className="text-amber-600 dark:text-amber-400" />;
    }
  };

  // ================= FILTER & PAGINATION =================
  const filteredOrders = orders.filter(order =>
    String(order.id).includes(searchValue) ||
    order.items?.some(item => item.name?.toLowerCase().includes(searchValue.toLowerCase())) ||
    order.status?.toLowerCase().includes(searchValue.toLowerCase())
  );

  const paginatedOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className={`min-h-screen flex flex-col ${
      darkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900"
    }`}>

      {/* ================= NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="My Orders"
        subtitle="Track real-time order updates"
        icon={Package}
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(1);
        }}
        searchPlaceholder="Search orders by item or ID..."
      />

      <div className="p-6 md:p-10 max-w-5xl mx-auto w-full flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Orders List</h1>
              <p className="text-gray-500 text-xs font-semibold mt-1">
                Manage and track your campus dining orders
              </p>
            </div>
            {filteredOrders.length > 0 && (
              <span className={`text-xs font-bold px-2.5 py-1.5 rounded-full ${
                darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-200 text-gray-600"
              }`}>
                {filteredOrders.length} {filteredOrders.length === 1 ? "order" : "orders"}
              </span>
            )}
          </div>

          {/* EMPTY */}
          {filteredOrders.length === 0 ? (
            <div className={`text-center py-20 rounded-3xl border-2 border-dashed ${
              darkMode ? "border-gray-700 text-gray-500" : "border-gray-200 text-gray-400"
            }`}>
              <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                darkMode ? "bg-gray-900" : "bg-gray-100"
              }`}>
                <Utensils size={24} className="opacity-50 text-slate-500" />
              </div>
              <p className="font-bold text-base">No orders found</p>
              <p className="text-xs mt-1 opacity-70">
                {searchValue ? "Try a different search query" : "Your order history will appear here"}
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {paginatedOrders.map((order) => (
                <div
                  key={order.id}
                  className={`rounded-2xl p-5 border transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${
                    darkMode ? "bg-gray-900/40 border-gray-800 hover:border-gray-700" : "bg-white border-gray-200/80 hover:border-gray-300"
                  }`}
                >
                  {/* TOP */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="font-extrabold text-base tracking-tight">Order #{order.id}</h2>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Calendar size={12} className="text-gray-400" />
                        <p className="text-[11px] text-gray-400 font-semibold">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleString()
                            : "No date"}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 text-xs rounded-full border flex items-center gap-1.5 font-bold ${getStatusStyle(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status || "Pending"}
                    </span>
                  </div>

                  {/* ITEMS */}
                  <div className={`border-t border-b py-3.5 space-y-2.5 ${
                    darkMode ? "border-gray-800" : "border-gray-100"
                  }`}>
                    {(order.items || []).map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black ${
                            darkMode ? "bg-gray-850 text-gray-400" : "bg-gray-100 text-gray-600"
                          }`}>
                            {item.qty}
                          </span>
                          <span>
                            <span className="font-bold">{item.name}</span>
                            {item.addOns?.length > 0 && (
                              <span className={`block text-[10px] font-bold ${
                                darkMode ? "text-indigo-400" : "text-indigo-700"
                              }`}>
                                + {formatAddOns(item.addOns)}
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="font-bold text-sm">₦{getItemLineTotal(item).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {/* TOTAL */}
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-xs font-semibold text-gray-500">Total Amount</span>
                    <span className="font-black text-lg text-emerald-600 dark:text-emerald-400">₦{order.total}</span>
                  </div>

                  {/* PICKUP PIN BADGE */}
                  {order.status !== "Completed" && order.verification_code && (
                    <div className={`mt-3 py-2.5 px-4 rounded-xl border flex items-center justify-between transition-colors ${
                      darkMode ? "bg-gray-800/60 border-gray-750" : "bg-slate-50 border-slate-100"
                    }`}>
                      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Pickup Verification Code</span>
                      <span className="font-mono font-black text-sm tracking-widest text-indigo-650 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20">
                        {order.verification_code}
                      </span>
                    </div>
                  )}

                  {/* READY MESSAGE */}
                  {order.status === "Ready" && (
                    <div className="mt-4 p-4 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md border border-emerald-500/25">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                          <CheckCircle size={18} className="animate-bounce" />
                        </div>
                        <div>
                          <p className="font-black text-xs tracking-tight">Ready for pickup!</p>
                          <p className="text-[10px] opacity-90">Provide the verification code to the collection counter.</p>
                        </div>
                      </div>
                      <div className="bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/25 text-center shrink-0 flex items-center gap-2 self-start sm:self-auto">
                        <span className="text-[9px] uppercase font-bold tracking-wider opacity-85">Code:</span>
                        <span className="font-mono font-black text-sm tracking-widest">{order.verification_code || "N/A"}</span>
                      </div>
                    </div>
                  )}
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

export default MyOrders;
