import { useEffect, useState } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle,
  Moon,
  Sun,
  CreditCard,
  ChefHat,
  ArrowRight,
  Clock,
  MapPin,
  UtensilsCrossed
} from "lucide-react";
import DashboardTopNav from "../DashboardTopNav";
import Pagination from "../Pagination";

const ADD_ON_OPTIONS = [
  { id: "fish", name: "Fish", price: 700 },
  { id: "meat", name: "Meat", price: 500 },
  { id: "chicken", name: "Chicken", price: 800 },
  { id: "ponmo", name: "Ponmo", price: 300 },
  { id: "egg", name: "Egg", price: 250 },
  { id: "plantain", name: "Plantain", price: 400 },
  { id: "sausage", name: "Sausage", price: 350 }
];

const getAddOnsTotal = (addOns = []) =>
  addOns.reduce((sum, addOn) => sum + (Number(addOn.price) || 0), 0);

const getItemUnitPrice = (item) =>
  (Number(item.price) || 0) + getAddOnsTotal(item.addOns);

const getItemLineTotal = (item) =>
  getItemUnitPrice(item) * (Number(item.qty) || 0);

const formatAddOns = (addOns = []) =>
  addOns.map((addOn) => addOn.name).join(", ");

const OrderFood = ({ darkMode, setDarkMode }) => {
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [expandedDishId, setExpandedDishId] = useState(null);
  const [selectedAddOns, setSelectedAddOns] = useState({});
  const [searchValue, setSearchValue] = useState("");

  // Pagination states
  const [menuPage, setMenuPage] = useState(1);
  const menuPageSize = 4; // 4 items per page for clean 2x2 grid layout
  const [ordersPage, setOrdersPage] = useState(1);
  const ordersPageSize = 3; // 3 items per page for live orders

  const API_BASE = "http://localhost/campus-life-hub/campus-api/config";

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user?.name || user?.data?.name || "Student";
  const userEmail = user?.email || user?.data?.email || "guest";

  // ================= CART =================
  const getSelectedAddOns = (itemId) => selectedAddOns[itemId] || [];

  const toggleDishExtras = (itemId) => {
    setExpandedDishId((current) => current === itemId ? null : itemId);
  };

  const toggleAddOn = (itemId, addOn) => {
    setSelectedAddOns((prev) => {
      const current = prev[itemId] || [];
      const exists = current.some((option) => option.id === addOn.id);

      return {
        ...prev,
        [itemId]: exists
          ? current.filter((option) => option.id !== addOn.id)
          : [...current, addOn]
      };
    });
  };

  const addToCart = (item, addOns = getSelectedAddOns(item.id)) => {
    const normalizedAddOns = [...addOns].sort((a, b) => a.id.localeCompare(b.id));
    const addOnKey = normalizedAddOns.map((addOn) => addOn.id).join("-") || "plain";
    const cartKey = `${item.id}-${addOnKey}`;

    setCart((prev) => {
      const exists = prev.find((c) => c.cartKey === cartKey);
      if (exists) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [
        ...prev,
        {
          ...item,
          price: Number(item.price) || 0,
          addOns: normalizedAddOns,
          addOnsTotal: getAddOnsTotal(normalizedAddOns),
          cartKey,
          qty: 1
        }
      ];
    });
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, qty: item.qty - 1 } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  // ================= LOAD MENU =================
  const loadMenu = (showLoading = false) => {
    if (showLoading) {
      setMenuLoading(true);
    }
    setMenuError("");

    fetch(`${API_BASE}/get_dishes.php?available=1`)
      .then(res => res.json())
      .then(data => {
        const dishes = (data || []).map((dish) => ({
          ...dish,
          price: Number(dish.price) || 0
        }));

        setMenu(dishes);
      })
      .catch(err => {
        console.log(err);
        setMenuError("Unable to load menu.");
      })
      .finally(() => setMenuLoading(false));
  };

  // ================= LOAD ORDERS =================
  const loadOrders = () => {
    fetch(`${API_BASE}/get_orders.php`)
      .then(res => res.json())
      .then(data => setOrders(data || []))
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetch(`${API_BASE}/get_dishes.php?available=1`)
      .then(res => res.json())
      .then(data => {
        const dishes = (data || []).map((dish) => ({
          ...dish,
          price: Number(dish.price) || 0
        }));

        setMenu(dishes);
      })
      .catch(err => {
        console.log(err);
        setMenuError("Unable to load menu.");
      })
      .finally(() => setMenuLoading(false));

    fetch(`${API_BASE}/get_orders.php`)
      .then(res => res.json())
      .then(data => setOrders(data || []))
      .catch(err => console.log(err));
  }, []);

  const total = cart.reduce((sum, item) => sum + getItemLineTotal(item), 0);

  // ================= PAYSTACK PAYMENT =================
  const payWithPaystack = () => {
    if (cart.length === 0) return alert("Cart is empty");

    const handler = window.PaystackPop.setup({
      key: import.meta.env.VITE_PAYSTACK_KEY,
      email: userEmail,
      amount: total * 100,
      currency: "NGN",

      callback: function (response) {
        const payload = {
          user_name: userName,
          email: userEmail,
          items: cart,
          total: total,
          reference: response.reference
        };
        const staffNotify = fetch(
          `${API_BASE}/create_notification.php`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: "Incoming Order",
              message: `${userName} just placed an order worth ₦${total}`,
              type: "order",
              target: "staff"
            }),
          }
        );
        const notify = fetch(
          `${API_BASE}/create_notification.php`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: "Order Placed",
              message: `Hi ${userName}, your order has been received successfully`,
              type: "order",
              target: userName.toLowerCase()
            }),
          }
        );

        const order = fetch(`${API_BASE}/create_order.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        Promise.all([staffNotify, notify, order])
          .then(async ([aRes, nRes, oRes]) => {
            const aData = await aRes.json();
            const nData = await nRes.json();
            const oData = await oRes.json();

            console.log("STAFF NOTIFICATION:", aData);
            console.log("NOTIFICATION:", nData);
            console.log("ORDER:", oData);

            alert("Order placed successfully!");
            setCart([]);
            loadOrders();
          })
          .catch(err => {
            console.log("Error:", err);
          });
      }
    });

    handler.openIframe();
  };

  // ================= AUTO TRACKING =================
  useEffect(() => {
    const interval = setInterval(() => {
      loadMenu();
      loadOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "Preparing": return "bg-amber-100 text-amber-700 border-amber-200";
      case "Ready": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "Delivered": return "bg-slate-100 text-slate-600 border-slate-200";
      default: return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Preparing": return <Clock size={14} />;
      case "Ready": return <CheckCircle size={14} />;
      case "Delivered": return <MapPin size={14} />;
      default: return null;
    }
  };

  // ================= SEARCH & PAGINATION FILTER =================
  const filteredMenu = menu.filter((dish) =>
    dish.name?.toLowerCase().includes(searchValue.toLowerCase()) ||
    dish.description?.toLowerCase().includes(searchValue.toLowerCase())
  );

  const paginatedMenu = filteredMenu.slice((menuPage - 1) * menuPageSize, menuPage * menuPageSize);

  // Filter student's own orders for the history view
  const myOrders = (orders || [])
    .filter((order) => order.user === userName)
    .sort((a, b) => b.id - a.id);

  const paginatedOrders = myOrders.slice((ordersPage - 1) * ordersPageSize, ordersPage * ordersPageSize);

  return (
    <div className={darkMode ? "bg-slate-800 text-slate-100 min-h-screen" : "bg-slate-50 text-slate-800 min-h-screen"}>

      {/* ================= NAVBAR ================= */}
      <DashboardTopNav
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        title="Order Food"
        subtitle="Skip queue & order meals"
        icon={ChefHat}
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setMenuPage(1); // Reset menu page on search
        }}
        searchPlaceholder="Search dishes on the menu..."
      />

      {/* ================= BODY ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 max-w-7xl mx-auto">

        {/* MENU */}
        <div className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-xl flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${darkMode ? "bg-slate-800" : "bg-white"} shadow-sm`}>
                  <UtensilsCrossed size={20} className="text-indigo-500" />
                </div>
                Menu
              </h2>
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                darkMode ? "bg-slate-800 text-slate-400" : "bg-white text-black"
              } shadow-sm border ${darkMode ? "border-slate-700" : "border-slate-200"}`}>
                {filteredMenu.length} items
              </span>
            </div>

            {menuLoading ? (
              <div className={`text-center py-16 rounded-2xl border-2 border-dashed ${
                darkMode ? "border-slate-800 text-slate-500" : "border-slate-200 text-slate-400"
              }`}>
                <UtensilsCrossed size={44} className="mx-auto mb-4 opacity-40" />
                <p className="font-medium text-lg">Loading menu</p>
              </div>
            ) : menuError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
                {menuError}
              </div>
            ) : filteredMenu.length === 0 ? (
              <div className={`text-center py-16 rounded-2xl border-2 border-dashed ${
                darkMode ? "border-slate-800 text-slate-500" : "border-slate-200 text-slate-400"
              }`}>
                <UtensilsCrossed size={44} className="mx-auto mb-4 opacity-40" />
                <p className="font-medium text-lg">No dishes found matching search</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-6">
                {paginatedMenu.map((item) => {
                  const itemAddOns = getSelectedAddOns(item.id);
                  const isExpanded = expandedDishId === item.id;

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleDishExtras(item.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          toggleDishExtras(item.id);
                        }
                      }}
                      className={`group cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 ${
                        darkMode
                          ? "bg-slate-900 border-slate-800 hover:border-slate-700 focus:ring-white/10"
                          : "bg-white border-slate-200 hover:border-slate-300 focus:ring-slate-900/10"
                      }`}
                    >
                      <div className={`relative h-40 overflow-hidden ${
                        darkMode ? "bg-slate-800" : "bg-slate-100"
                      }`}>
                        {item.image ? (
                          <img
                            src={item.image}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            alt={item.name}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <UtensilsCrossed size={36} className={darkMode ? "text-slate-600" : "text-slate-400"} />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-bold text-lg">{item.name}</h3>
                            <p className={`text-sm font-semibold mt-0.5 ${darkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                              ₦{item.price.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {item.description && (
                          <p className={`mb-4 line-clamp-2 text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                            {item.description}
                          </p>
                        )}

                        {isExpanded && (
                          <div
                            className={`mb-4 rounded-xl border p-3 ${
                              darkMode
                                ? "border-slate-700 bg-slate-800/70"
                               : "border-slate-200 bg-slate-50"
                            }`}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <div className="mb-3 flex items-center justify-between gap-3">
                              <p className={`text-xs font-bold uppercase tracking-wide ${
                                darkMode ? "text-slate-400" : "text-slate-50"
                              }`}>
                                Proteins & extras
                              </p>
                              {itemAddOns.length > 0 && (
                                <span className={`text-xs font-bold ${
                                  darkMode ? "text-indigo-300" : "text-indigo-700"
                                }`}>
                                  +₦{getAddOnsTotal(itemAddOns).toLocaleString()}
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              {ADD_ON_OPTIONS.map((addOn) => {
                                const selected = itemAddOns.some((option) => option.id === addOn.id);

                                return (
                                  <button
                                    key={addOn.id}
                                    type="button"
                                    onClick={() => toggleAddOn(item.id, addOn)}
                                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-bold transition-colors duration-200 ${
                                      selected
                                        ? darkMode
                                          ? "border-indigo-400 bg-indigo-500/20 text-indigo-100"
                                          : "border-indigo-50 bg-indigo-50 text-indigo-800"
                                        : darkMode
                                          ? "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                                    }`}
                                  >
                                    <span>{addOn.name}</span>
                                    <span className={selected ? "" : "opacity-70"}>₦{addOn.price}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            addToCart(item, itemAddOns);
                          }}
                          className={`w-full flex cursor-pointer items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-95 ${
                            darkMode
                              ? "bg-white text-black hover:bg-slate-200"
                              : "bg-slate-900 text-white hover:bg-slate-800"
                          }`}
                        >
                          <Plus size={16} strokeWidth={2.5} />
                          {itemAddOns.length > 0 ? "Add meal to Cart" : "Add to Cart"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8">
            <Pagination
              page={menuPage}
              totalItems={filteredMenu.length}
              pageSize={menuPageSize}
              onPageChange={(p) => setMenuPage(p)}
              darkMode={darkMode}
              label="dishes"
            />
          </div>
        </div>

        {/* CART */}
        <div className="lg:col-span-1">
          <div className={`sticky top-28 rounded-2xl border p-6 shadow-sm ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}>
            <h2 className="font-bold text-xl mb-6 flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${darkMode ? "bg-slate-800" : "bg-slate-100"}`}>
                <ShoppingCart size={20} className="text-indigo-500" />
              </div>
              Cart
            </h2>

            {cart.length === 0 ? (
              <div className={`text-center py-12 rounded-xl border-2 border-dashed ${
                darkMode ? "border-slate-800 text-slate-500" : "border-slate-200 text-slate-400"
              }`}>
                <ShoppingCart size={40} className="mx-auto mb-3 opacity-50" />
                <p className="font-medium">Your cart is empty</p>
                <p className="text-sm mt-1 opacity-70">Add items from the menu</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.cartKey || item.id} className={`flex items-center gap-3 p-3 rounded-xl ${
                    darkMode ? "bg-slate-800/50" : "bg-slate-50"
                  }`}>
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                    ) : (
                      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg ${
                        darkMode ? "bg-slate-700" : "bg-slate-200"
                      }`}>
                        <UtensilsCrossed size={20} className={darkMode ? "text-slate-500" : "text-slate-400"} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{item.name}</p>
                      <p className={`text-xs font-medium ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                        ₦{getItemUnitPrice(item).toLocaleString()} each
                      </p>
                      {item.addOns?.length > 0 && (
                        <p className={`mt-1 text-[11px] font-semibold ${
                          darkMode ? "text-indigo-300" : "text-indigo-700"
                        }`}>
                          {formatAddOns(item.addOns)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => removeFromCart(item.cartKey)}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${
                          darkMode
                            ? "bg-slate-700 hover:bg-slate-600 text-slate-300"
                            : "bg-white hover:bg-slate-200 text-slate-600 border border-slate-200"
                        }`}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-bold text-sm">{item.qty}</span>
                      <button
                        onClick={() => addToCart(item, item.addOns || [])}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${
                          darkMode
                            ? "bg-slate-700 hover:bg-slate-600 text-slate-300"
                            : "bg-white hover:bg-slate-200 text-slate-600 border border-slate-200"
                        }`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))}

                <div className={`pt-4 mt-4 border-t ${darkMode ? "border-slate-800" : "border-slate-200"}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>Subtotal</span>
                    <span className="font-semibold">₦{total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>Items</span>
                    <span className="font-semibold">{cart.reduce((a, b) => a + b.qty, 0)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-dashed border-slate-300 dark:border-slate-700">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-xl text-indigo-500">₦{total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={payWithPaystack}
                  className="mt-2 w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3.5 rounded-xl font-bold text-sm transition-all duration-200 active:scale-95 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  Pay now <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= LIVE ORDERS ================= */}
      <div className="p-8 max-w-7xl mx-auto border-t dark:border-slate-800 mt-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-bold text-xl flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${darkMode ? "bg-slate-800" : "bg-white"} shadow-sm border ${darkMode ? "border-slate-700" : "border-slate-200"}`}>
              <Clock size={20} className="text-indigo-500" />
            </div>
            My Dining History
          </h2>
          {myOrders.length > 0 && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              darkMode ? "bg-slate-900 text-slate-400" : "bg-white border text-slate-600 shadow-sm"
            }`}>
              {myOrders.length} total
            </span>
          )}
        </div>

        {myOrders.length === 0 ? (
          <div className={`text-center py-16 rounded-2xl border-2 border-dashed ${
            darkMode ? "border-slate-800 text-slate-500" : "border-slate-200 text-slate-400"
          }`}>
            <CheckCircle size={48} className="mx-auto mb-4 opacity-40" />
            <p className="font-medium text-lg">No orders yet</p>
            <p className="text-sm mt-1 opacity-70">Your order history will appear here</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedOrders.map((o) => (
                <div key={o.id} className={`p-5 rounded-2xl border transition-all hover:shadow-md ${
                  darkMode
                    ? "bg-slate-900 border-slate-800 hover:border-slate-700"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold text-sm">
                        {o.user_name ? o.user_name.charAt(0).toUpperCase() : "U"}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{o.user || "Unknown User"}</p>
                        <p className={`text-xs ${darkMode ? "text-slate-500" : "text-slate-400"}`}>Order #{o.id.toString().slice(-4)}</p>
                      </div>
                    </div>
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(o.status)}`}>
                      {getStatusIcon(o.status)}
                      {o.status}
                    </span>
                  </div>

                  <div className={`space-y-2 mb-4 p-3 rounded-xl text-sm ${
                    darkMode ? "bg-slate-800/50" : "bg-slate-50"
                  }`}>
                    {o.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-3 text-xs">
                        <span className={darkMode ? "text-slate-300" : "text-slate-650"}>
                          <span>
                            {item.name} <span className="opacity-60">x{item.qty}</span>
                          </span>
                          {item.addOns?.length > 0 && (
                            <span className={`block text-[10px] font-bold ${
                              darkMode ? "text-indigo-300" : "text-indigo-700"
                            }`}>
                              {formatAddOns(item.addOns)}
                            </span>
                          )}
                        </span>
                        <span className="font-bold">₦{getItemLineTotal(item).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {o.status !== "Completed" && o.verification_code && (
                    <div className={`mt-3 py-2 px-3 rounded-xl border flex items-center justify-between transition-colors mb-3 ${
                      darkMode ? "bg-slate-800/40 border-slate-700/60" : "bg-slate-50/70 border-slate-100"
                    }`}>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pickup PIN</span>
                      <span className="font-mono font-black text-xs tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20">
                        {o.verification_code}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-dashed border-slate-300 dark:border-slate-700">
                    <div className="flex items-center gap-1.5">
                      <CreditCard size={14} className={darkMode ? "text-slate-500" : "text-slate-400"} />
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                        {o.paymentStatus}
                      </span>
                    </div>
                    <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">₦{o.total.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              page={ordersPage}
              totalItems={myOrders.length}
              pageSize={ordersPageSize}
              onPageChange={(p) => setOrdersPage(p)}
              darkMode={darkMode}
              label="history items"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderFood;
