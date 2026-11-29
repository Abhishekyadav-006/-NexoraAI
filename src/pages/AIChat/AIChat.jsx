import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  MessageSquare,
  Trash2,
  Search,
  Pencil,
  Check,
  X,
  Copy,
  CheckCheck,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import ChatInput from "../../components/chat/ChatInput";
import { useTheme } from "../../context/ThemeContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function chatApi(endpoint, options = {}) {
  const token = localStorage.getItem("neurodesk-token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }

  return data;
}

function AIChat() {
  const { darkMode } = useTheme();

  // =====================================================
  // CREATE NEW CHAT
  // =====================================================

  const createNewChat = () => ({
    id: `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,

    title: "New Chat",

    time: "Just now",

    messages: [
      {
        id: `${Date.now()}-welcome`,
        sender: "ai",
        message:
          "Welcome to NeuroDesk AI! How can I help you today?",
      },
    ],
  });

  // =====================================================
  // CHATS
  // =====================================================

  const [chats, setChats] = useState(() => {
    try {
      const savedChats = localStorage.getItem(
        "neurodesk-chats"
      );

      if (savedChats) {
        const parsedChats = JSON.parse(savedChats);

        if (
          Array.isArray(parsedChats) &&
          parsedChats.length > 0
        ) {
          return parsedChats;
        }
      }
    } catch (error) {
      console.error(
        "❌ Failed to load chats:",
        error
      );
    }

    return [createNewChat()];
  });

  // =====================================================
  // ACTIVE CHAT
  // =====================================================

  const [activeChat, setActiveChat] = useState(() => {
    try {
      return (
        localStorage.getItem(
          "neurodesk-active-chat"
        ) || null
      );
    } catch {
      return null;
    }
  });

  // =====================================================
  // SEARCH
  // =====================================================

  const [search, setSearch] = useState("");

  // =====================================================
  // EDIT / RENAME SIDEBAR CHAT
  // =====================================================

  const [editingChatId, setEditingChatId] = useState(null);
  const [editingChatTitle, setEditingChatTitle] = useState("");

  // =====================================================
  // AI TYPING
  // =====================================================

  const [isTyping, setIsTyping] = useState(false);

  // =====================================================
  // EDIT MESSAGE
  // =====================================================

  const [editingMessageId, setEditingMessageId] =
    useState(null);

  const [editingText, setEditingText] = useState("");

  // =====================================================
  // COPIED MESSAGE
  // =====================================================

  const [copiedMessageId, setCopiedMessageId] =
    useState(null);

  // =====================================================
  // LOAD CHAT HISTORY FROM MONGODB
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const loadChats = async () => {
      const token = localStorage.getItem("neurodesk-token");
      if (!token) return;

      try {
        const data = await chatApi("/api/chats");
        if (cancelled || !Array.isArray(data.chats)) return;

        if (data.chats.length > 0) {
          setChats(data.chats);
          const savedActive = localStorage.getItem("neurodesk-active-chat");
          const selected = data.chats.some((chat) => chat.id === savedActive)
            ? savedActive
            : data.chats[0].id;
          setActiveChat(selected);
        }
      } catch (error) {
        console.warn("⚠️ MongoDB chat history unavailable:", error.message);
      }
    };

    loadChats();

    return () => {
      cancelled = true;
    };
  }, []);

  // =====================================================
  // MAKE SURE ACTIVE CHAT EXISTS
  // =====================================================

  useEffect(() => {
    if (!activeChat && chats.length > 0) {
      setActiveChat(chats[0].id);
      return;
    }

    const exists = chats.some(
      (chat) => chat.id === activeChat
    );

    if (
      activeChat &&
      !exists &&
      chats.length > 0
    ) {
      setActiveChat(chats[0].id);
    }
  }, [chats, activeChat]);

  // =====================================================
  // SAVE CHATS
  // =====================================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "neurodesk-chats",
        JSON.stringify(chats)
      );
    } catch (error) {
      console.error(
        "❌ Failed to save chats:",
        error
      );
    }
  }, [chats]);

  // =====================================================
  // SAVE ACTIVE CHAT
  // =====================================================

  useEffect(() => {
    if (activeChat) {
      localStorage.setItem(
        "neurodesk-active-chat",
        activeChat
      );
    }
  }, [activeChat]);

  // =====================================================
  // CURRENT CHAT
  // =====================================================

  const currentChat = useMemo(() => {
    return (
      chats.find(
        (chat) => chat.id === activeChat
      ) || chats[0]
    );
  }, [chats, activeChat]);

  // =====================================================
  // FILTER CHATS
  // =====================================================

  const filteredChats = chats.filter((chat) =>
    `${chat.title} ${chat.time}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // =====================================================
  // NEW CHAT
  // =====================================================

  const handleNewChat = async () => {
    if (isTyping) return;

    try {
      const data = await chatApi("/api/chats", {
        method: "POST",
        body: JSON.stringify({ title: "New Chat" }),
      });

      if (data?.chat) {
        setChats((prevChats) => [data.chat, ...prevChats]);
        setActiveChat(data.chat.id);
        setSearch("");
        return;
      }
    } catch (error) {
      console.warn("⚠️ Could not create MongoDB chat:", error.message);
    }

    const newChat = createNewChat();
    setChats((prevChats) => [newChat, ...prevChats]);
    setActiveChat(newChat.id);
    setSearch("");
  };

  // =====================================================
  // DELETE CHAT
  // =====================================================

  const deleteChat = async (chatId, event) => {
    event?.stopPropagation();
    if (isTyping) return;

    const confirmDelete = window.confirm("Delete this chat?");
    if (!confirmDelete) return;

    try {
      await chatApi(`/api/chats/${chatId}`, { method: "DELETE" });
    } catch (error) {
      console.warn("⚠️ MongoDB delete failed:", error.message);
    }

    setChats((prevChats) => {
      const remainingChats = prevChats.filter((chat) => chat.id !== chatId);

      if (remainingChats.length === 0) {
        const newChat = createNewChat();
        setTimeout(() => setActiveChat(newChat.id), 0);
        return [newChat];
      }

      if (chatId === activeChat) {
        setTimeout(() => setActiveChat(remainingChats[0].id), 0);
      }

      return remainingChats;
    });
  };

  // =====================================================
  // START EDIT / RENAME CHAT
  // =====================================================

  const startEditChat = (chat, event) => {
    event?.stopPropagation();

    if (isTyping) return;

    setEditingChatId(chat.id);
    setEditingChatTitle(chat.title || "New Chat");
  };

  // =====================================================
  // SAVE CHAT NAME
  // =====================================================

  const saveChatTitle = async (chatId, event) => {
    event?.stopPropagation();

    const cleanTitle = editingChatTitle.trim();
    if (!cleanTitle) return;

    try {
      await chatApi(`/api/chats/${chatId}`, {
        method: "PATCH",
        body: JSON.stringify({ title: cleanTitle }),
      });
    } catch (error) {
      console.warn("⚠️ MongoDB rename failed:", error.message);
    }

    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === chatId ? { ...chat, title: cleanTitle } : chat
      )
    );

    setEditingChatId(null);
    setEditingChatTitle("");
  };

  // =====================================================
  // CANCEL CHAT EDIT
  // =====================================================

  const cancelChatEdit = (event) => {
    event?.stopPropagation();

    setEditingChatId(null);
    setEditingChatTitle("");
  };

  // =====================================================
  // DELETE MESSAGE
  // =====================================================

  const deleteMessage = (
    messageId,
    event
  ) => {
    event?.stopPropagation();

    if (isTyping) return;

    const confirmDelete = window.confirm(
      "Delete this message?"
    );

    if (!confirmDelete) return;

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id !== activeChat) {
          return chat;
        }

        return {
          ...chat,

          messages: (
            chat.messages || []
          ).filter(
            (msg) => msg.id !== messageId
          ),
        };
      })
    );
  };

  // =====================================================
  // START EDIT MESSAGE
  // =====================================================

  const startEditMessage = (
    message,
    event
  ) => {
    event?.stopPropagation();

    if (isTyping) return;

    setEditingMessageId(message.id);
    setEditingText(message.message);
  };

  // =====================================================
  // CANCEL EDIT
  // =====================================================

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditingText("");
  };

  // =====================================================
  // SAVE EDIT
  // =====================================================

  const saveEditedMessage = (
    messageId
  ) => {
    const cleanText = editingText.trim();

    if (!cleanText) return;

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id !== activeChat) {
          return chat;
        }

        return {
          ...chat,

          messages: (
            chat.messages || []
          ).map((msg) =>
            msg.id === messageId
              ? {
                  ...msg,
                  message: cleanText,
                }
              : msg
          ),
        };
      })
    );

    setEditingMessageId(null);
    setEditingText("");
  };

  // =====================================================
  // COPY MESSAGE
  // =====================================================

  const copyMessage = async (
    message,
    messageId
  ) => {
    try {
      await navigator.clipboard.writeText(
        message
      );

      setCopiedMessageId(messageId);

      setTimeout(() => {
        setCopiedMessageId(null);
      }, 1500);
    } catch (error) {
      console.error(
        "❌ Copy failed:",
        error
      );
    }
  };

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const sendMessage = async (text) => {
    if (!text || !text.trim()) {
      return;
    }

    if (isTyping) {
      return;
    }

    const cleanText = text.trim();

    const chatIdAtRequest = activeChat;

    const chatAtRequest = chats.find(
      (chat) => chat.id === chatIdAtRequest
    );

    if (!chatAtRequest) {
      console.error(
        "❌ Active chat not found"
      );
      return;
    }

    // ===================================================
    // BUILD CONVERSATION HISTORY
    // ===================================================

    const history = (
      chatAtRequest.messages || []
    )
      .filter(
        (msg) =>
          msg &&
          (
            msg.sender === "user" ||
            msg.sender === "ai"
          )
      )
      .filter(
        (msg) =>
          typeof msg.message === "string" &&
          msg.message.trim().length > 0
      )
      .filter(
        (msg) =>
          !(
            msg.sender === "ai" &&
            msg.message.includes(
              "Welcome to NeuroDesk AI"
            )
          )
      )
      .slice(-20)
      .map((msg) => ({
        sender: msg.sender,
        message: msg.message.trim(),
      }));

    console.log(
      "🧠 Sending context:",
      history.length,
      "messages"
    );

    // ===================================================
    // USER MESSAGE
    // ===================================================

    const userMessage = {
      id: `${Date.now()}-user-${Math.random()
        .toString(36)
        .slice(2, 8)}`,

      sender: "user",

      message: cleanText,
    };

    // ===================================================
    // UPDATE UI
    // ===================================================

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id !== chatIdAtRequest) {
          return chat;
        }

        return {
          ...chat,

          title:
            chat.title === "New Chat"
              ? cleanText.length > 25
                ? `${cleanText.slice(
                    0,
                    25
                  )}...`
                : cleanText
              : chat.title,

          time: "Just now",

          messages: [
            ...(chat.messages || []),
            userMessage,
          ],
        };
      })
    );

    setIsTyping(true);

    // ===================================================
    // REQUEST TIMEOUT
    // ===================================================

    const controller =
      new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 60000);

    try {
      // =================================================
      // API REQUEST
      // =================================================

      const token = localStorage.getItem("neurodesk-token");

          const response = await fetch(
            "http://localhost:5000/api/chat",
            {
              method: "POST",

              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },

              body: JSON.stringify({
                message: cleanText,
                history: history,
                chatId: chatIdAtRequest,
              }),

              signal: controller.signal,
            }
          );

      // =================================================
      // READ RESPONSE
      // =================================================

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "AI server returned an invalid response."
        );
      }

      // =================================================
      // API ERROR
      // =================================================

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `AI server error (${response.status})`
        );
      }

      // =================================================
      // CHECK AI RESPONSE
      // =================================================

      if (
        !data ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          "AI returned an empty response."
        );
      }

      // =================================================
      // SYNC MONGODB CHAT ID
      // =================================================

      if (data.chatId && data.chatId !== chatIdAtRequest) {
        setChats((prevChats) =>
          prevChats.map((chat) =>
            chat.id === chatIdAtRequest
              ? { ...chat, id: data.chatId }
              : chat
          )
        );
        setActiveChat(data.chatId);
      }

      // =================================================
      // AI MESSAGE
      // =================================================

      const aiMessage = {
        id: `${Date.now()}-ai-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

        sender: "ai",

        message: data.reply.trim(),
      };

      // =================================================
      // ADD AI MESSAGE
      // =================================================

      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (
            chat.id !==
            chatIdAtRequest
          ) {
            return chat;
          }

          return {
            ...chat,

            time: "Just now",

            messages: [
              ...(chat.messages || []),
              aiMessage,
            ],
          };
        })
      );

      console.log(
        "🤖 AI response added successfully"
      );
    } catch (error) {
      console.error(
        "❌ Chat Error:",
        error
      );

      let errorText =
        "Something went wrong while connecting to NeuroDesk AI.";

      if (
        error?.name ===
        "AbortError"
      ) {
        errorText =
          "⏱️ AI response timed out. Please try again.";
      } else if (
        error?.message ===
        "Failed to fetch"
      ) {
        errorText =
          "🔌 Cannot connect to NeuroDesk AI server. Please make sure the server is running on port 5000.";
      } else if (
        error?.message
      ) {
        errorText = `⚠️ ${error.message}`;
      }

      const errorMessage = {
        id: `${Date.now()}-error-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

        sender: "ai",

        message: errorText,
      };

      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (
            chat.id !==
            chatIdAtRequest
          ) {
            return chat;
          }

          return {
            ...chat,

            messages: [
              ...(chat.messages || []),
              errorMessage,
            ],
          };
        })
      );
    } finally {
      clearTimeout(timeoutId);
      setIsTyping(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className={`flex h-[calc(100vh-64px)] transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* =================================================
          CHAT SIDEBAR
      ================================================= */}

      <aside
        className={`hidden md:flex w-72 flex-col border-r transition-colors ${
          darkMode
            ? "bg-slate-950 border-slate-800"
            : "bg-white border-slate-200"
        }`}
      >
        {/* New Chat */}

        <div className="p-4">
          <button
            onClick={handleNewChat}
            disabled={isTyping}
            className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-4 py-3 rounded-xl transition"
          >
            <Plus size={18} />

            New Chat
          </button>
        </div>

        {/* Search */}

        <div className="px-4 pb-4">
          <div
            className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${
              darkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-slate-100 border-slate-200"
            }`}
          >
            <Search
              size={17}
              className={
                darkMode
                  ? "text-slate-500"
                  : "text-slate-400"
              }
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search chats..."
              className={`w-full bg-transparent outline-none text-sm ${
                darkMode
                  ? "text-white placeholder:text-slate-500"
                  : "text-slate-900 placeholder:text-slate-400"
              }`}
            />
          </div>
        </div>

        {/* Chat List */}

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          {filteredChats.length === 0 ? (
            <div className="text-center text-slate-500 text-sm py-10">
              No chats found.
            </div>
          ) : (
            filteredChats.map((chat) => {
              const isEditing = editingChatId === chat.id;

              return (
                <div
                  key={chat.id}
                  className={`group flex items-center gap-2 p-2 rounded-xl mb-2 transition ${
                    chat.id === activeChat
                      ? darkMode
                        ? "bg-cyan-500/10 border border-cyan-500/30"
                        : "bg-cyan-50 border border-cyan-200"
                      : darkMode
                      ? "hover:bg-slate-900"
                      : "hover:bg-slate-100"
                  }`}
                >
                  {/* Chat Select */}
                  <button
                    onClick={() => {
                      if (!isEditing) {
                        setActiveChat(chat.id);
                      }
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left"
                  >
                    <MessageSquare
                      size={18}
                      className={
                        chat.id === activeChat
                          ? "text-cyan-400 shrink-0"
                          : darkMode
                          ? "text-slate-500 shrink-0"
                          : "text-slate-400 shrink-0"
                      }
                    />

                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <input
                          value={editingChatTitle}
                          onChange={(e) =>
                            setEditingChatTitle(e.target.value)
                          }
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              saveChatTitle(chat.id, e);
                            }

                            if (e.key === "Escape") {
                              cancelChatEdit(e);
                            }
                          }}
                          autoFocus
                          className={`w-full px-2 py-1 rounded-lg outline-none border text-sm ${
                            darkMode
                              ? "bg-slate-800 border-slate-700 text-white"
                              : "bg-white border-slate-300 text-slate-900"
                          }`}
                        />
                      ) : (
                        <>
                          <p
                            className={`font-medium text-sm truncate ${
                              darkMode
                                ? "text-white"
                                : "text-slate-900"
                            }`}
                          >
                            {chat.title}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            {chat.messages?.length || 0} messages
                          </p>
                        </>
                      )}
                    </div>
                  </button>

                  {/* Chat Actions */}
                  <div className="flex items-center shrink-0">
                    {isEditing ? (
                      <>
                        {/* Save */}
                        <button
                          onClick={(e) => saveChatTitle(chat.id, e)}
                          disabled={!editingChatTitle.trim()}
                          className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition disabled:opacity-40"
                          title="Save"
                        >
                          <Check size={15} />
                        </button>

                        {/* Cancel */}
                        <button
                          onClick={(e) => cancelChatEdit(e)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition"
                          title="Cancel"
                        >
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        {/* Edit / Rename */}
                        <button
                          onClick={(e) => startEditChat(chat, e)}
                          disabled={isTyping}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 transition disabled:cursor-not-allowed"
                          title="Rename chat"
                        >
                          <Pencil size={15} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={(e) => deleteChat(chat.id, e)}
                          disabled={isTyping}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition disabled:cursor-not-allowed"
                          title="Delete chat"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* =================================================
          MAIN CHAT
      ================================================= */}

      <main className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}

        <div
          className={`border-b px-5 md:px-8 py-4 transition-colors ${
            darkMode
              ? "border-slate-800 bg-slate-950"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <h1 className="font-bold text-lg truncate">
                {currentChat?.title ||
                  "NeuroDesk AI"}
              </h1>

              <p className="text-xs text-slate-500 mt-1">
                {isTyping
                  ? "NeuroDesk AI is thinking..."
                  : "AI-powered workspace assistant"}
              </p>
            </div>

            {isTyping && (
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:300ms]" />
              </div>
            )}
          </div>
        </div>

        {/* =================================================
            MESSAGES
        ================================================= */}

        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
          <div className="max-w-5xl mx-auto space-y-5">
            {currentChat?.messages?.map(
              (msg) => {
                const isUser =
                  msg.sender === "user";

                const isEditing =
                  editingMessageId ===
                  msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex ${
                      isUser
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div className="group max-w-[90%] md:max-w-[80%]">
                      {/* Message Bubble */}

                      <div
                        className={`rounded-2xl px-5 py-4 ${
                          isUser
                            ? "bg-cyan-500 text-white rounded-br-md"
                            : darkMode
                            ? "bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-md"
                            : "bg-white border border-slate-200 text-slate-900 rounded-bl-md shadow-sm"
                        }`}
                      >
                        {isEditing ? (
                          /* =================================================
                             EDIT MODE
                          ================================================= */
                          <div className="space-y-3">
                            <textarea
                              value={editingText}
                              onChange={(e) =>
                                setEditingText(
                                  e.target.value
                                )
                              }
                              autoFocus
                              rows={4}
                              className={`w-full resize-none rounded-xl p-3 outline-none border ${
                                darkMode
                                  ? "bg-slate-800 border-slate-700 text-white"
                                  : "bg-slate-100 border-slate-300 text-slate-900"
                              }`}
                            />

                            <div className="flex justify-end gap-2">
                              <button
                                onClick={
                                  cancelEdit
                                }
                                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm ${
                                  darkMode
                                    ? "bg-slate-800 hover:bg-slate-700"
                                    : "bg-slate-200 hover:bg-slate-300"
                                }`}
                              >
                                <X
                                  size={15}
                                />
                                Cancel
                              </button>

                              <button
                                onClick={() =>
                                  saveEditedMessage(
                                    msg.id
                                  )
                                }
                                disabled={
                                  !editingText.trim()
                                }
                                className="flex items-center gap-1 px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white text-sm disabled:opacity-50"
                              >
                                <Check
                                  size={15}
                                />
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* =================================================
                             NORMAL MESSAGE
                          ================================================= */
                          <div
                            className={`text-sm md:text-base break-words leading-7 ${
                              !isUser
                                ? "prose prose-invert max-w-none"
                                : ""
                            }`}
                          >
                            {isUser ? (
                              <div className="whitespace-pre-wrap">
                                {msg.message}
                              </div>
                            ) : (
                              <ReactMarkdown
                                remarkPlugins={[
                                  remarkGfm,
                                ]}
                              >
                                {msg.message}
                              </ReactMarkdown>
                            )}
                          </div>
                        )}
                      </div>

                      {/* =================================================
                          MESSAGE ACTIONS
                      ================================================= */}

                      {!isEditing && (
                        <div
                          className={`flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                            isUser
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          {/* COPY */}

                          <button
                            onClick={() =>
                              copyMessage(
                                msg.message,
                                msg.id
                              )
                            }
                            className={`p-1.5 rounded-lg transition ${
                              darkMode
                                ? "text-slate-500 hover:text-white hover:bg-slate-800"
                                : "text-slate-400 hover:text-slate-900 hover:bg-slate-200"
                            }`}
                            title="Copy"
                          >
                            {copiedMessageId ===
                            msg.id ? (
                              <CheckCheck
                                size={15}
                              />
                            ) : (
                              <Copy
                                size={15}
                              />
                            )}
                          </button>

                          {/* EDIT USER MESSAGE */}

                          {isUser && (
                            <button
                              onClick={(e) =>
                                startEditMessage(
                                  msg,
                                  e
                                )
                              }
                              disabled={
                                isTyping
                              }
                              className={`p-1.5 rounded-lg transition ${
                                darkMode
                                  ? "text-slate-500 hover:text-cyan-400 hover:bg-slate-800"
                                  : "text-slate-400 hover:text-cyan-600 hover:bg-slate-200"
                              }`}
                              title="Edit message"
                            >
                              <Pencil
                                size={15}
                              />
                            </button>
                          )}

                          {/* DELETE */}

                          <button
                            onClick={(e) =>
                              deleteMessage(
                                msg.id,
                                e
                              )
                            }
                            disabled={
                              isTyping
                            }
                            className={`p-1.5 rounded-lg transition ${
                              darkMode
                                ? "text-slate-500 hover:text-red-400 hover:bg-slate-800"
                                : "text-slate-400 hover:text-red-500 hover:bg-slate-200"
                            }`}
                            title="Delete message"
                          >
                            <Trash2
                              size={15}
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
            )}

            {/* =================================================
                TYPING INDICATOR
            ================================================= */}

            {isTyping && (
              <div className="flex justify-start">
                <div
                  className={`rounded-2xl rounded-bl-md px-5 py-4 ${
                    darkMode
                      ? "bg-slate-900 border border-slate-800"
                      : "bg-white border border-slate-200"
                  }`}
                >
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:150ms]" />
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* =================================================
            INPUT
        ================================================= */}

        <ChatInput
          onSend={sendMessage}
          disabled={isTyping}
        />
      </main>
    </div>
  );
}

export default AIChat;