import { NavLink } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

import {
  MdDashboard,
  MdOutlineChat,
  MdImage,
  MdAnalytics,
  MdPeople,
  MdSettings,
} from "react-icons/md";

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: <MdDashboard size={22} />,
  },
  {
    name: "AI Chat",
    path: "/chat",
    icon: <MdOutlineChat size={22} />,
  },
  {
    name: "Image Studio",
    path: "/image",
    icon: <MdImage size={22} />,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: <MdAnalytics size={22} />,
  },
  {
    name: "Team",
    path: "/team",
    icon: <MdPeople size={22} />,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: <MdSettings size={22} />,
  },
];

function Sidebar() {
  const { darkMode } = useTheme();

  return (
    <aside
      className={`w-64 min-h-screen border-r p-5 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800 text-white"
          : "bg-white border-slate-200 text-slate-900"
      }`}
    >
      {/* Logo */}
      <h1 className="text-2xl font-bold text-cyan-400 mb-10">
        Nexora AI
      </h1>

      {/* Navigation */}
      <nav>
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-colors ${
                isActive
                  ? "bg-cyan-500 text-white"
                  : darkMode
                  ? "text-slate-300 hover:bg-slate-800 hover:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            {item.icon}

            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;