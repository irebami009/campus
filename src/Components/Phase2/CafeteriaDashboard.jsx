import { useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle,
  UtensilsCrossed,
  ChefHat,
  AlertCircle,
  Package,
  Inbox,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Image,
  Calendar,
  Receipt
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";
import Pagination from "../Pagination";

const formatAddOns = (addOns = []) =>
  addOns.map((addOn) => addOn.name).join(", ");

const formatOrderItemSummary = (item) =>
  item.addOns?.length > 0
    ? `${item.name} (${formatAddOns(item.addOns)})`
    : item.name;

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

const CafeteriaDashboard = ({ darkMode, setDarkMode }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || user?.data?.name || "Staff";

  const [orders, setOrders] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [dishForm, setDishForm] = useState({
    name: "",
    price: "",
    image: "",
    description: "",
    available: true
  });
  const [dishSaving, setDishSaving] = useState(false);
  const [dishError, setDishError] = useState("");
  const [dishSuccess, setDishSuccess] = useState("");

  const [verifyingOrder, setVerifyingOrder] = useState(null);
  const [verificationCodeInput, setVerificationCodeInput] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [verificationLoading, setVerificationLoading] = useState(false);

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  // ================= LOAD ORDERS (FROM DB) =================
  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/get_orders.php`);
      const data = await res.json();
      setOrders(data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const loadDishes = async () => {
    try {
      const res = await fetch(`${API_BASE}/get_dishes.php`);
      const data = await res.json();
      setDishes(data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetch(`${API_BASE}/get_orders.php`)
      .then(res => res.json())
      .then(data => setOrders(data || []))
      .catch(err => console.log(err));

    fetch(`${API_BASE}/get_dishes.php`)
      .then(res => res.json())
      .then(data => setDishes(data || []))
      .catch(err => console.log(err));
  }, []);

  const handleDishChange = (event) => {
    const { name, value, type, checked } = event.target;
    setDishForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const createDish = async (event) => {
    event.preventDefault();
    setDishError("");
    setDishSuccess("");

    if (!dishForm.name.trim() || Number(dishForm.price) <= 0) {
      setDishError("Dish name and price are required.");
      return;
    }

    setDishSaving(true);

    try {
      const res = await fetch(`${API_BASE}/create_dish.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...dishForm,
          price: Number(dishForm.price),
          created_by: userName
        })
      });

      const data = await res.json();

      if (!data.success) {
        setDishError(data.message || data.error || "Unable to add dish.");
        return;
      }

      setDishForm({
        name: "",
        price: "",
        image: "",
        description: "",
        available: true
      });
      setDishSuccess("Dish added.");
      loadDishes();
    } catch (err) {
      console.log(err);
      setDishError("Unable to add dish.");
    } finally {
      setDishSaving(false);
    }
  };

  const toggleDishAvailability = async (dish) => {
    try {
      await fetch(`${API_BASE}/update_dish.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: dish.id,
          available: !dish.available
        })
      });

      loadDishes();
    } catch (err) {
      console.log(err);
    }
  };

  const deleteDish = async (id) => {
    if (!window.confirm("Delete this dish?")) return;

    try {
      await fetch(`${API_BASE}/delete_dish.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ id })
      });

      loadDishes();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= UPDATE STATUS =================
  const updateStatus = async (id, status, verificationCode = null) => {
    try {
      const payload = { id, status };
      if (verificationCode !== null) {
        payload.verification_code = verificationCode;
      }
      const res = await fetch(`${API_BASE}/update_order_status.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.log(err);
      return { success: false, message: "Connection to server failed." };
    }
  };

  const markPreparing = async (id) => {
    await updateStatus(id, "Preparing");
    loadOrders();
  };
  const markReady = async (id) => {
    await updateStatus(id, "Ready");
    loadOrders();
  };
  const markCompleted = async (id) => {
    await updateStatus(id, "Completed");
    loadOrders();
  };

  const initiateComplete = (order) => {
    if (!order.verification_code || order.verification_code.trim() === "") {
      markCompleted(order.id);
    } else {
      setVerifyingOrder(order);
      setVerificationCodeInput("");
      setVerificationError("");
    }
  };

  const handleVerifyComplete = async (e) => {
    e.preventDefault();
    if (!verificationCodeInput.trim()) {
      setVerificationError("Please enter the verification code.");
      return;
    }
    setVerificationLoading(true);
    setVerificationError("");
    const res = await updateStatus(verifyingOrder.id, "Completed", verificationCodeInput.trim());
    setVerificationLoading(false);
    if (res && res.success) {
      setVerifyingOrder(null);
      setVerificationCodeInput("");
      loadOrders();
    } else {
      setVerificationError(res?.message || "Invalid verification code.");
    }
  };

  // ================= SORT & FILTER & PAGINATION =================
  const filteredDishes = dishes.filter(dish =>
    dish.name?.toLowerCase().includes(searchValue.toLowerCase()) ||
    dish.description?.toLowerCase().includes(searchValue.toLowerCase())
  );

  const sortedOrders = [...orders].sort((a, b) => b.id - a.id);
  const filteredOrders = sortedOrders.filter(order =>
    order.user?.toLowerCase().includes(searchValue.toLowerCase()) ||
    order.items?.some(item => item.name?.toLowerCase().includes(searchValue.toLowerCase())) ||
    String(order.id).includes(searchValue)
  );

  const paginatedOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);

  // ================= STATS =================
  const totalOrders = orders.length;
  const availableDishes = dishes.filter(dish => dish.available).length;
  const preparing = orders.filter(o => o.status === "Preparing").length;
  const completed = orders.filter(o => o.status === "Completed").length;

  const stats = [
    { title: "Total Orders", value: totalOrders, icon: ClipboardList },
    { title: "Available Dishes", value: availableDishes, icon: Package },
    { title: "In Preparation", value: preparing, icon: UtensilsCrossed },
    { title: "Completed", value: completed, icon: CheckCircle }
  ];

  return (
    <div className={`flex-1 min-h-screen ${
      darkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900"
    }`}>

      {/* ================= NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Cafeteria Dashboard"
        subtitle="Food Order System"
        icon={ChefHat}
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(1); // reset page on search
        }}
        searchPlaceholder="Search orders or dishes..."
      />

      {/* ================= MAIN ================= */}
      <div className="p-8 max-w-7xl mx-auto">

        {/* ================= STATS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {stats.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className={`group p-6 rounded-2xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                  darkMode
                    ? "bg-gray-900 border-gray-800 hover:border-gray-600"
                    : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 ${
                  darkMode 
                    ? "bg-gray-800 text-gray-300" 
                    : "bg-gray-100 text-gray-600"
                }`}>
                  <Icon size={22} />
                </div>

                <h2 className="text-3xl font-extrabold tracking-tight">
                  {item.value}
                </h2>

                <p className={`text-sm font-medium mt-1 ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* ================= DISHES ================= */}
        <div className="mt-12 grid grid-cols-1 xl:grid-cols-[minmax(320px,420px)_1fr] gap-6">
          <form
            onSubmit={createDish}
            className={`rounded-2xl border p-6 ${
              darkMode
                ? "bg-gray-900 border-gray-800"
                : "bg-white border-gray-200 shadow-sm"
            }`}
          >
            <div className="flex items-center gap-3 mb-6">
              <Package size={22} className={darkMode ? "text-gray-400" : "text-gray-500"} />
              <h2 className="text-xl font-bold tracking-tight">Add Dish</h2>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className={`text-xs font-bold uppercase ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                  Dish name
                </span>
                <input
                  name="name"
                  value={dishForm.name}
                  onChange={handleDishChange}
                  className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${
                    darkMode
                      ? "bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-white/10"
                      : "bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-gray-900/10"
                  }`}
                  placeholder="Jollof rice"
                />
              </label>

              <label className="block">
                <span className={`text-xs font-bold uppercase ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                  Price
                </span>
                <input
                  name="price"
                  value={dishForm.price}
                  onChange={handleDishChange}
                  type="number"
                  min="1"
                  className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${
                    darkMode
                      ? "bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-white/10"
                      : "bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-gray-900/10"
                  }`}
                  placeholder="500"
                />
              </label>

              <label className="block">
                <span className={`text-xs font-bold uppercase ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                  Image URL
                </span>
                <input
                  name="image"
                  value={dishForm.image}
                  onChange={handleDishChange}
                  className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${
                    darkMode
                      ? "bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-white/10"
                      : "bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-gray-900/10"
                  }`}
                  placeholder="https://example.com/dish.jpg"
                />
              </label>

              <label className="block">
                <span className={`text-xs font-bold uppercase ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                  Description
                </span>
                <textarea
                  name="description"
                  value={dishForm.description}
                  onChange={handleDishChange}
                  rows="3"
                  className={`mt-2 w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4 ${
                    darkMode
                      ? "bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-white/10"
                      : "bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-gray-900/10"
                  }`}
                  placeholder="Optional"
                />
              </label>

              <label className="flex items-center gap-3">
                <input
                  name="available"
                  checked={dishForm.available}
                  onChange={handleDishChange}
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                />
                <span className="text-sm font-semibold">Available now</span>
              </label>

              {dishError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                  {dishError}
                </p>
              )}

              {dishSuccess && (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                  {dishSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={dishSaving}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-bold text-white transition-colors duration-200 hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={18} />
                {dishSaving ? "Adding..." : "Add Dish"}
              </button>
            </div>
          </form>

          <div className={`rounded-2xl border overflow-hidden ${
            darkMode
              ? "bg-gray-900 border-gray-800"
              : "bg-white border-gray-200 shadow-sm"
          }`}>
            <div className={`flex items-center justify-between border-b p-6 ${
              darkMode ? "border-gray-800" : "border-gray-100"
            }`}>
              <div className="flex items-center gap-3">
                <UtensilsCrossed size={22} className={darkMode ? "text-gray-400" : "text-gray-500"} />
                <h2 className="text-xl font-bold tracking-tight">Menu</h2>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-600"
              }`}>
                {filteredDishes.length}
              </span>
            </div>

            {filteredDishes.length === 0 ? (
              <div className="p-12 text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  darkMode ? "bg-gray-800" : "bg-gray-100"
                }`}>
                  <Package size={28} className={darkMode ? "text-gray-600" : "text-gray-400"} />
                </div>
                <p className={`font-semibold ${darkMode ? "text-gray-400" : "text-gray-500"}`}>No dishes match search</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
                {filteredDishes.map((dish) => (
                  <div
                    key={dish.id}
                    className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                      darkMode ? "bg-gray-950 border-gray-800" : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className={`h-32 flex items-center justify-center overflow-hidden ${
                      darkMode ? "bg-gray-800" : "bg-gray-100"
                    }`}>
                      {dish.image ? (
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Image size={32} className={darkMode ? "text-gray-600" : "text-gray-400"} />
                      )}
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate font-bold">{dish.name}</h3>
                          <p className={`text-sm font-extrabold ${darkMode ? "text-emerald-400" : "text-emerald-700"}`}>
                            ₦{Number(dish.price).toLocaleString()}
                          </p>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2 py-1 text-[11px] font-bold ${
                          dish.available
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-gray-200 bg-gray-100 text-gray-500"
                        }`}>
                          {dish.available ? "Available" : "Hidden"}
                        </span>
                      </div>

                      {dish.description && (
                        <p className={`mt-3 line-clamp-2 text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                          {dish.description}
                        </p>
                      )}

                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => toggleDishAvailability(dish)}
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors duration-200 ${
                            darkMode
                              ? "bg-gray-800 text-white hover:bg-gray-700"
                              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                          }`}
                        >
                          {dish.available ? <EyeOff size={15} /> : <Eye size={15} />}
                          {dish.available ? "Hide" : "Show"}
                        </button>

                        <button
                          onClick={() => deleteDish(dish.id)}
                          className="flex cursor-pointer items-center justify-center rounded-xl bg-red-50 px-3 py-2 text-red-600 transition-colors duration-200 hover:bg-red-100"
                          aria-label={`Delete ${dish.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================= ORDERS ================= */}
        <div className="mt-12">

          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Inbox size={22} className={darkMode ? "text-gray-400" : "text-gray-500"} />
              <h2 className="text-xl font-bold tracking-tight">
                Incoming Orders
              </h2>
              {filteredOrders.length > 0 && (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-600"
                }`}>
                  {filteredOrders.length}
                </span>
              )}
            </div>
          </div>

          <div className={`rounded-2xl border overflow-hidden ${
            darkMode
              ? "bg-gray-900 border-gray-800"
              : "bg-white border-gray-200 shadow-sm"
          }`}>

            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  darkMode ? "bg-gray-800" : "bg-gray-100"
                }`}>
                  <Package size={28} className={darkMode ? "text-gray-600" : "text-gray-400"} />
                </div>
                <p className={`font-semibold ${darkMode ? "text-gray-400" : "text-gray-500"}`}>No orders found</p>
                <p className={`text-sm mt-1 ${darkMode ? "text-gray-600" : "text-gray-400"}`}>Try searching for a different student or item</p>
              </div>
            ) : (
              paginatedOrders.map((order) => (
                <div
                  key={order.id}
                  className={`flex flex-col md:flex-row md:items-center justify-between p-6 border-b last:border-none gap-4 transition-all duration-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                    darkMode ? "border-gray-800" : "border-gray-100"
                  }`}
                >

                  {/* LEFT */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-1.5 mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                          darkMode ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-600"
                        }`}>
                          {order.user?.charAt(0)?.toUpperCase()}
                        </div>
                        <h3 className="font-bold text-base">
                          {order.user}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold ml-10 sm:ml-0">
                        <span className="hidden sm:inline opacity-40">•</span>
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

                    <p className={`text-sm mt-1 truncate ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                      {order.items?.map(formatOrderItemSummary).join(", ")}
                    </p>

                    <p className={`text-xs font-semibold mt-2 ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                      Total: <span className="text-base font-extrabold text-gray-900 dark:text-white">₦{order.total}</span>
                    </p>
                  </div>

                  {/* STATUS */}
                  <div className="md:px-4">
                    <Status status={order.status} />
                  </div>

                  {/* ACTIONS */}
                  <div className="flex gap-2 flex-wrap">

                    <button
                      onClick={() => markPreparing(order.id)}
                      className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 ${
                        darkMode 
                          ? "bg-gray-800 text-white hover:bg-gray-700 border border-gray-700" 
                          : "bg-gray-900 text-white hover:bg-gray-800"
                      }`}
                    >
                      Prepare
                    </button>

                    <button
                      onClick={() => markReady(order.id)}
                      className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-emerald-700"
                    >
                      Ready
                    </button>

                     <button
                      onClick={() => initiateComplete(order)}
                      className="px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-blue-700 cursor-pointer"
                    >
                      Complete
                    </button>

                  </div>

                </div>
              ))
            )}

          </div>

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

      {/* ================= VERIFICATION MODAL ================= */}
      {verifyingOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-in fade-in duration-200">
          <div className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 relative animate-in zoom-in-95 duration-200 ${
            darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          }`}>
            <h3 className="text-xl font-bold tracking-tight mb-2 flex items-center gap-2">
              <CheckCircle size={22} className="text-blue-500 animate-pulse" />
              Verify Order Pickup
            </h3>
            
            <p className={`text-xs font-semibold mb-4 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
              Please enter the student's 6-digit pickup verification code to complete this delivery.
            </p>

            <div className={`p-4 rounded-2xl border mb-5 ${
              darkMode ? "bg-slate-950 border-slate-850" : "bg-slate-50 border-slate-100"
            }`}>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-bold text-gray-400">Order ID:</span>
                <span className="font-extrabold text-blue-500">#{verifyingOrder.id}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-gray-400">Student:</span>
                <span className="font-black">{verifyingOrder.user}</span>
              </div>
            </div>

            <form onSubmit={handleVerifyComplete}>
              <div className="mb-4">
                <label className="block text-center mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
                    6-Digit Verification PIN
                  </span>
                </label>
                <input
                  type="text"
                  maxLength="6"
                  value={verificationCodeInput}
                  onChange={(e) => setVerificationCodeInput(e.target.value.replace(/\D/g, ''))}
                  className={`w-full text-center text-3xl font-mono font-black tracking-[0.5em] py-3.5 border-2 rounded-2xl outline-none transition duration-200 focus:ring-4 ${
                    darkMode 
                      ? "bg-slate-950 border-slate-850 text-white focus:border-indigo-500 focus:ring-indigo-500/10" 
                      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500 focus:ring-indigo-500/10"
                  }`}
                  placeholder="000000"
                  required
                  autoFocus
                />
              </div>

              {verificationError && (
                <div className="mb-5 p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400 text-xs font-bold text-center">
                  {verificationError}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setVerifyingOrder(null)}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center ${
                    darkMode 
                      ? "bg-slate-800 hover:bg-slate-700 text-slate-200" 
                      : "bg-slate-105 hover:bg-slate-200 text-slate-700 border border-gray-200"
                  }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={verificationLoading || verificationCodeInput.length < 6}
                  className="flex-1 py-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                >
                  {verificationLoading ? "Verifying..." : "Verify & Complete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CafeteriaDashboard;

// ================= STATUS =================
const Status = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case "Ready":
        return { 
          color: "text-emerald-700", 
          bg: "bg-emerald-50", 
          border: "border-emerald-200",
          icon: <CheckCircle size={14} className="text-emerald-600" />
        };
      case "Preparing":
        return { 
          color: "text-blue-700", 
          bg: "bg-blue-50", 
          border: "border-blue-200",
          icon: <UtensilsCrossed size={14} className="text-blue-600" />
        };
      case "Completed":
        return { 
          color: "text-indigo-700", 
          bg: "bg-indigo-50", 
          border: "border-indigo-200",
          icon: <CheckCircle size={14} className="text-indigo-600" />
        };
      default:
        return { 
          color: "text-amber-700", 
          bg: "bg-amber-50", 
          border: "border-amber-200",
          icon: <AlertCircle size={14} className="text-amber-600" />
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border ${config.bg} ${config.color} ${config.border}`}>
      {config.icon}
      {status || "Pending"}
    </span>
  );
};
