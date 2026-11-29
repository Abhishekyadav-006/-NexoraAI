import {
  Users,
  Bot,
  DollarSign,
  UsersRound,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import RevenueChart from "../../components/dashboard/RevenueChart";
import RecentActivity from "../../components/dashboard/RecentActivity";
import UsageChart from "../../components/dashboard/UsageChart";

import { useTheme } from "../../context/ThemeContext";

function Dashboard() {
  const { darkMode } = useTheme();

  const stats = [
    {
      title: "Total Users",
      value: "12,480",
      change: "+12% this month",
      icon: <Users size={26} />,
      color: "bg-cyan-500/20 text-cyan-400",
    },

    {
      title: "AI Requests",
      value: "89,340",
      change: "+24% this week",
      icon: <Bot size={26} />,
      color: "bg-purple-500/20 text-purple-400",
    },

    {
      title: "Revenue",
      value: "$18,420",
      change: "+9% this month",
      icon: <DollarSign size={26} />,
      color: "bg-green-500/20 text-green-400",
    },

    {
      title: "Active Teams",
      value: "248",
      change: "+6 today",
      icon: <UsersRound size={26} />,
      color: "bg-orange-500/20 text-orange-400",
    },
  ];

  return (
    <div
      className={`min-h-screen p-8 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >

      {/* Header */}
      <h1
        className={`text-4xl font-bold ${
          darkMode ? "text-white" : "text-slate-900"
        }`}
      >
        Welcome Back 👋
      </h1>

      <p
        className={`mt-2 ${
          darkMode
            ? "text-slate-400"
            : "text-slate-600"
        }`}
      >
        Here is your AI dashboard overview.
      </p>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">

        {stats.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            change={item.change}
            icon={item.icon}
            color={item.color}
          />
        ))}

      </div>

      {/* Revenue + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

        <div className="xl:col-span-2">
          <RevenueChart />
        </div>

        <RecentActivity />

      </div>

      {/* Usage + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

        <UsageChart />

        {/* Quick Actions */}
        <div
          className={`rounded-2xl border p-6 transition-colors duration-300 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <h2
            className={`text-xl font-semibold mb-4 ${
              darkMode
                ? "text-white"
                : "text-slate-900"
            }`}
          >
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-4">

            <button className="bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl py-3 transition">
              New Chat
            </button>

            <button className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl py-3 transition">
              Generate Image
            </button>

            <button className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-3 transition">
              Create Report
            </button>

            <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl py-3 transition">
              Invite Team
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;