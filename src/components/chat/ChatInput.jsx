import { useState } from "react";
import { Send } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function ChatInput({ onSend, disabled = false }) {
  const [text, setText] = useState("");
  const { darkMode } = useTheme();

  const handleSend = () => {
    const cleanText = text.trim();

    if (!cleanText || disabled) return;

    onSend(cleanText);
    setText("");
  };

  const handleKeyDown = (e) => {
    // Enter = Send
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }

    // Shift + Enter = New Line
    if (e.key === "Enter" && e.shiftKey) {
      return;
    }
  };

  return (
    <div
      className={`border-t p-4 md:p-5 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="max-w-5xl mx-auto">

        {/* Input Area */}
        <div className="flex items-end gap-3">

          {/* Textarea */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
            placeholder={
              disabled
                ? "NeuroDesk AI is thinking..."
                : "Ask NeuroDesk AI..."
            }
            className={`flex-1 resize-none rounded-xl px-4 py-3 outline-none border transition-all duration-300 ${
              darkMode
                ? "bg-slate-800 text-white border-slate-700 placeholder:text-slate-500 focus:border-cyan-500"
                : "bg-slate-100 text-slate-900 border-slate-200 placeholder:text-slate-400 focus:border-cyan-500"
            } ${
              disabled
                ? "opacity-60 cursor-not-allowed"
                : ""
            }`}
          />

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={
              disabled || !text.trim()
            }
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white font-semibold transition-all duration-300 ${
              disabled || !text.trim()
                ? "bg-slate-600 cursor-not-allowed opacity-60"
                : "bg-cyan-500 hover:bg-cyan-600 active:scale-95"
            }`}
          >
            <Send size={18} />

            <span className="hidden sm:inline">
              Send
            </span>
          </button>

        </div>

        {/* Hint */}
        <p
          className={`text-center text-xs mt-2 ${
            darkMode
              ? "text-slate-500"
              : "text-slate-400"
          }`}
        >
          Enter to send • Shift + Enter for new line
        </p>

      </div>
    </div>
  );
}

export default ChatInput;