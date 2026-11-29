import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { useTheme } from "../../context/ThemeContext";

const data = [
  { month: "Jan", revenue: 4000 },
  { month: "Feb", revenue: 3000 },
  { month: "Mar", revenue: 5200 },
  { month: "Apr", revenue: 6100 },
  { month: "May", revenue: 5800 },
  { month: "Jun", revenue: 7200 },
];

function RevenueChart() {
  const { darkMode } = useTheme();

  const gridColor = darkMode ? "#334155" : "#e2e8f0";
  const textColor = darkMode ? "#94a3b8" : "#64748b";

  return (
    <div
      className={`rounded-2xl p-6 border transition-colors duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      {/* Heading */}
      <h2
        className={`text-xl font-semibold mb-5 ${
          darkMode
            ? "text-white"
            : "text-slate-900"
        }`}
      >
        Revenue Overview
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>

          {/* Grid */}
          <CartesianGrid
            stroke={gridColor}
            strokeDasharray="3 3"
          />

          {/* X Axis */}
          <XAxis
            dataKey="month"
            stroke={textColor}
          />

          {/* Y Axis */}
          <YAxis
            stroke={textColor}
          />

          {/* Tooltip */}
          <Tooltip
            contentStyle={{
              backgroundColor: darkMode
                ? "#0f172a"
                : "#ffffff",

              border: darkMode
                ? "1px solid #334155"
                : "1px solid #e2e8f0",

              borderRadius: "10px",

              color: darkMode
                ? "#ffffff"
                : "#0f172a",
            }}
          />

          {/* Revenue Line */}
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#06b6d4"
            strokeWidth={3}
          />

        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RevenueChart;