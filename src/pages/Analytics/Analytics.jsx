import { useState } from "react";

function Analytics() {
  const [period, setPeriod] = useState("7 Days");

  const stats = [
    {
      title: "AI Generations",
      value: "1,284",
      change: "+18.4%",
      icon: "✨",
    },
    {
      title: "Total Chats",
      value: "842",
      change: "+12.8%",
      icon: "💬",
    },
    {
      title: "Images Created",
      value: "426",
      change: "+24.6%",
      icon: "🖼️",
    },
    {
      title: "AI Usage",
      value: "68.4%",
      change: "+8.2%",
      icon: "⚡",
    },
  ];

  const activity = [35, 52, 42, 68, 55, 78, 92];

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">

        <div>
          <p className="text-cyan-400 font-semibold mb-2">
            NEXORA AI
          </p>

          <h1 className="text-4xl font-bold">
            Analytics
          </h1>

          <p className="text-slate-400 mt-2">
            Track your AI activity and productivity.
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 outline-none"
        >
          <option>7 Days</option>
          <option>30 Days</option>
          <option>90 Days</option>
        </select>

      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/40 transition"
          >
            <div className="flex items-center justify-between">

              <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center text-xl">
                {stat.icon}
              </div>

              <span className="text-sm text-emerald-400">
                {stat.change}
              </span>

            </div>

            <p className="text-slate-400 mt-5">
              {stat.title}
            </p>

            <h2 className="text-3xl font-bold mt-1">
              {stat.value}
            </h2>

          </div>
        ))}

      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

        {/* Activity Chart */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <div className="flex items-center justify-between mb-8">

            <div>
              <h2 className="text-xl font-bold">
                AI Activity
              </h2>

              <p className="text-slate-400 text-sm mt-1">
                Your activity during the last {period.toLowerCase()}
              </p>
            </div>

            <span className="text-cyan-400 text-sm">
              +18.4%
            </span>

          </div>

          {/* Chart */}
          <div className="h-64 flex items-end gap-3 md:gap-6">

            {activity.map((height, index) => (
              <div
                key={index}
                className="flex-1 h-full flex flex-col justify-end items-center gap-3"
              >

                <div
                  className="w-full max-w-12 bg-cyan-500/80 hover:bg-cyan-400 rounded-t-lg transition"
                  style={{ height: `${height}%` }}
                ></div>

                <span className="text-xs text-slate-500">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                </span>

              </div>
            ))}

          </div>

        </div>

        {/* Usage */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <h2 className="text-xl font-bold">
            AI Usage
          </h2>

          <p className="text-slate-400 text-sm mt-1">
            Monthly usage
          </p>

          <div className="flex items-center justify-center py-10">

            <div className="w-44 h-44 rounded-full border-[18px] border-cyan-500 flex items-center justify-center">
              <div className="text-center">
                <p className="text-3xl font-bold">
                  68%
                </p>

                <p className="text-xs text-slate-400">
                  Used
                </p>
              </div>
            </div>

          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-400">
              Used
            </span>

            <span>
              6,840 / 10,000
            </span>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full mt-3">
            <div className="h-2 w-[68%] bg-cyan-500 rounded-full"></div>
          </div>

        </div>

      </div>

      {/* Recent Activity */}
      <div className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl p-6">

        <h2 className="text-xl font-bold mb-6">
          Recent Activity
        </h2>

        <div className="space-y-4">

          {[
            ["✨", "Generated an AI image", "2 minutes ago"],
            ["💬", "Started a new AI conversation", "18 minutes ago"],
            ["📝", "Created a new prompt", "1 hour ago"],
            ["🖼️", "Downloaded an image", "3 hours ago"],
          ].map(([icon, title, time]) => (

            <div
              key={title}
              className="flex items-center gap-4 p-4 bg-slate-800/60 rounded-xl"
            >

              <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center">
                {icon}
              </div>

              <div className="flex-1">
                <p className="font-medium">
                  {title}
                </p>

                <p className="text-sm text-slate-500">
                  {time}
                </p>
              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default Analytics;