import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { useTheme } from "../../context/ThemeContext";

const data = [
  { day: "Mon", usage: 120 },
  { day: "Tue", usage: 210 },
  { day: "Wed", usage: 180 },
  { day: "Thu", usage: 260 },
  { day: "Fri", usage: 320 },
  { day: "Sat", usage: 290 },
  { day: "Sun", usage: 350 },
];

function UsageChart() {
  const { darkMode } = useTheme();

  const gridColor = darkMode ? "#334155" : "#e2e8f0";
  const textColor = darkMode ? "#94a3b8" : "#64748b";

  return (
    <div
      className={`rounded-2xl border p-6 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      <h2
        className={`text-xl font-semibold mb-5 ${
          darkMode
            ? "text-white"
            : "text-slate-900"
        }`}
      >
        Weekly AI Usage
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>

          <CartesianGrid
            stroke={gridColor}
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="day"
            stroke={textColor}
          />

          <YAxis
            stroke={textColor}
          />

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

          <Bar
            dataKey="usage"
            fill="#06b6d4"
            radius={[8, 8, 0, 0]}
          />

        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default UsageChart;