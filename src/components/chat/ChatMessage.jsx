import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useTheme } from "../../context/ThemeContext";

function ChatMessage({ sender, message }) {
  const { darkMode } = useTheme();

  const isAI = sender === "ai";

  return (
    <div
      className={`flex ${
        isAI ? "justify-start" : "justify-end"
      }`}
    >
      <div
        className={`max-w-3xl rounded-2xl px-5 py-4 ${
          isAI
            ? darkMode
              ? "bg-slate-900 text-slate-200"
              : "bg-white text-slate-800"
            : "bg-cyan-500 text-white"
        }`}
      >
        {isAI ? (
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
            >
              {message}
            </ReactMarkdown>
          </div>
        ) : (
          <p className="whitespace-pre-wrap">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default ChatMessage;