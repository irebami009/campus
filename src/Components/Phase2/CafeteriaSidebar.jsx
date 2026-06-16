import { Link, useLocation } from "react-router-dom";
import {
  Home,
  ClipboardList,
  Clock,
  CheckCircle,
  MessageSquareWarning,
  Bell,
  LogOut
} from "lucide-react";

const CafeteriaSidebar = ({ darkMode }) => {
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));

  const menuItems = [
    {
      name: "Dashboard",
      path: "/cafeteria-dashboard",
      icon: Home,
    },

    {
      name: "Incoming Orders",
      path: "/incoming-orders",
      icon: ClipboardList,
    },

    {
      name: "Orders In Progress",
      path: "/orders-progress",
      icon: Clock,
    },

    {
      name: "Completed Orders",
      path: "/completed-orders",
      icon: CheckCircle,
    },

    {
      name: "Food Complaints",
      path: "/food-complaints",
      icon: MessageSquareWarning,
    },

    {
      name: "Announcements",
      path: "/cafeteria-announcements",
      icon: Bell,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <aside
      className={`w-72 h-screen flex flex-col px-5 py-6 border-r ${
        darkMode
          ? "bg-gray-800 border-gray-700 text-white"
          : "bg-white border-gray-200 text-gray-900"
      }`}
    >
      {/* LOGO */}
      <div className="mb-10">
        <h1 className="text-xl font-bold">Campus Life Hub</h1>
        <p className="text-xs text-gray-500">Cafeteria Staff Portal</p>
      </div>

      {/* MENU */}
      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                isActive
                  ? "bg-gray-900 text-white"
                  : darkMode
                  ? "hover:bg-gray-700 text-gray-300"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div className="mt-auto pt-5 border-t">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "C"}
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              {user?.name || "Cafeteria Staff"}
            </h3>
            <p className="text-xs text-gray-500">Active</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default CafeteriaSidebar;