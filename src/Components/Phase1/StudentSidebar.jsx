import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  UtensilsCrossed,
  AlertTriangle,
  ClipboardList,
  Bell,
  User,
  LogOut
} from "lucide-react";

const StudentSidebar = ({ darkMode }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { name: "Home", path: "/student-dashboard", icon: Home },
    { name: "Order Food", path: "/order-food", icon: UtensilsCrossed },
    { name: "My Orders", path: "/my-orders", icon: ClipboardList },
    { name: "Report Issue", path: "/report-issue", icon: AlertTriangle },
    { name: "My Reports", path: "/my-reports", icon: ClipboardList },
    { name: "Profile", path: "/profile", icon: User },
  ];

  return (
    <aside
      className={`w-72 h-screen flex flex-col px-5 py-6 border-r transition ${
        darkMode
          ? "bg-gray-800 border-gray-700 text-white"
          : "bg-white border-gray-200 text-gray-900"
      }`}
    >

      {/* LOGO */}
      <div className="mb-10">
        <h1 className="text-xl font-bold">Campus Life Hub</h1>
        <p className="text-xs text-gray-500">Student Portal</p>
      </div>

      {/* MENU */}
      <nav className="flex flex-col gap-2 flex-1">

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

      {/* FOOTER (FIXED ALIGNMENT) */}
      <div
        className="mt-auto pt-6 pb-2 border-t border-gray-300 dark:border-gray-700 flex flex-col justify-center"
      >

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold">
            S
          </div>

          <div>
            <h3 className="text-sm font-semibold">Student</h3>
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

export default StudentSidebar;