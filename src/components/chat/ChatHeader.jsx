import { useTheme } from "../../context/ThemeContext";

function ChatHeader({ onNewChat }) {
  const { darkMode } = useTheme();

  return (
    <div
      className={`h-16 border-b flex items-center justify-between px-6 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      {/* Title */}
      <div>
        <h2
          className={`text-xl font-bold ${
            darkMode
              ? "text-white"
              : "text-slate-900"
          }`}
        >
          Nexora AI
        </h2>

        <p
          className={`text-sm ${
            darkMode
              ? "text-slate-400"
              : "text-slate-500"
          }`}
        >
          Your Intelligent AI Assistant
        </p>
      </div>

      {/* New Chat */}
      <button
        onClick={onNewChat}
        className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-xl transition-colors"
      >
        New Chat
      </button>
    </div>
  );
}

export default ChatHeader;