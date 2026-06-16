import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  ClipboardList,
  CheckCircle,
  Send,
  Bell,
  Settings,
  LogOut
} from "lucide-react";

const AdminSidebar = ({ darkMode }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menu = [
    {
      name: "Overview",
      path: "/admin-dashboard",
      icon: LayoutDashboard,
      desc: "System summary"
    },
    {
      name: "Student Complaints",
      path: "/student-complaints",
      icon: AlertTriangle,
      desc: "Review submitted issues"
    },
    {
      name: "Approve Complaints",
      path: "/approve-complaints",
      icon: CheckCircle,
      desc: "Accept or reject reports"
    },
    {
      name: "Users",
      path: "/users",
      icon: Users,
      desc: "Students & staff accounts"
    },
    {
      name: "Reports",
      path: "/admin-reports",
      icon: ClipboardList,
      desc: "System activity logs"
    },
  ];

  return (
    <aside
      className={`w-72 h-screen flex flex-col px-5 py-6 border-r ${
        darkMode
          ? "bg-gray-800 border-gray-700 text-white"
          : "bg-white border-gray-200 text-gray-900"
      }`}
    >

      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-xl font-bold">Admin Panel</h1>
        <p className="text-xs text-gray-500">Complaint Governance System</p>
      </div>

      {/* MENU */}
      <nav className="flex flex-col gap-2 flex-1">

        {menu.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-start gap-3 px-4 py-3 rounded-xl transition ${
                isActive
                  ? "bg-gray-900 text-white"
                  : darkMode
                    ? "hover:bg-gray-700 text-gray-300"
                    : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <Icon size={18} className="mt-1" />

              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs opacity-70">{item.desc}</p>
              </div>
            </Link>
          );
        })}

      </nav>

      {/* FOOTER (FIXED LAYOUT) */}
      <div className="mt-auto pt-6 pb-2 border-t border-gray-300 dark:border-gray-700 flex flex-col justify-center">

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold">
            A
          </div>

          <div>
            <h3 className="text-sm font-semibold">Admin</h3>
            <p className="text-xs text-gray-500">Oversight Role</p>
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

export default AdminSidebar;