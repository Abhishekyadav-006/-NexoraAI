import { useTheme } from "../../context/ThemeContext";

const activities = [
  {
    id: 1,
    user: "Rahul Sharma",
    action: "generated an AI report",
    time: "2 min ago",
  },
  {
    id: 2,
    user: "Ananya Singh",
    action: "created a new workspace",
    time: "15 min ago",
  },
  {
    id: 3,
    user: "John Doe",
    action: "invited a team member",
    time: "1 hour ago",
  },
  {
    id: 4,
    user: "Sarah Lee",
    action: "upgraded to Pro plan",
    time: "3 hours ago",
  },
];

function RecentActivity() {
  const { darkMode } = useTheme();

  return (
    <div
      className={`rounded-2xl border p-6 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      {/* Heading */}
      <h2
        className={`text-xl font-semibold mb-6 ${
          darkMode
            ? "text-white"
            : "text-slate-900"
        }`}
      >
        Recent Activity
      </h2>

      {/* Activities */}
      <div className="space-y-5">

        {activities.map((activity) => (
          <div
            key={activity.id}
            className={`flex items-center justify-between border-b pb-3 transition-colors ${
              darkMode
                ? "border-slate-800"
                : "border-slate-200"
            }`}
          >
            <div>

              <p
                className={
                  darkMode
                    ? "text-white"
                    : "text-slate-900"
                }
              >
                <span className="font-semibold">
                  {activity.user}
                </span>{" "}
                {activity.action}
              </p>

              <p
                className={`text-sm mt-1 ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }`}
              >
                {activity.time}
              </p>

            </div>
          </div>
        ))}

      </div>
    </div>
  );
}

export default RecentActivity;