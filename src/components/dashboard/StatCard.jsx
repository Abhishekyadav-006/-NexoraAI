import { useTheme } from "../../context/ThemeContext";

function StatCard({
  title,
  value,
  change,
  icon,
  color,
}) {
  const { darkMode } = useTheme();

  return (
    <div
      className={`border rounded-2xl p-6 hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-1 transition-all duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">

        <div>
          {/* Title */}
          <p
            className={`text-sm ${
              darkMode
                ? "text-slate-400"
                : "text-slate-600"
            }`}
          >
            {title}
          </p>

          {/* Value */}
          <h2
            className={`text-3xl font-bold mt-3 ${
              darkMode
                ? "text-white"
                : "text-slate-900"
            }`}
          >
            {value}
          </h2>

          {/* Change */}
          <p className="text-green-400 text-sm mt-4">
            {change}
          </p>
        </div>

        {/* Icon */}
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center ${color}`}
        >
          {icon}
        </div>

      </div>
    </div>
  );
}

export default StatCard;