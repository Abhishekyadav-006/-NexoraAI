import { useState } from "react";
import {
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function ChatSidebar({
  chats,
  activeChat,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
}) {
  const { darkMode } = useTheme();

  const [search, setSearch] = useState("");
  const [menuId, setMenuId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const filteredChats = chats.filter((chat) =>
    chat.title
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const startRename = (chat) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
    setMenuId(null);
  };

  const saveRename = () => {
    if (!editTitle.trim()) return;

    onRenameChat(
      editingId,
      editTitle.trim()
    );

    setEditingId(null);
    setEditTitle("");
  };

  return (
    <aside
      className={`w-72 h-screen flex flex-col border-r transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 border-slate-800 text-white"
          : "bg-white border-slate-200 text-slate-900"
      }`}
    >
      {/* Header */}

      <div className="p-5 border-b border-slate-800">

        <div className="flex items-center justify-between mb-5">

          <div>
            <h2 className="text-xl font-bold">
              Nexora AI
            </h2>

            <p className="text-xs text-slate-500">
              Chat History
            </p>
          </div>

          <button
            onClick={onNewChat}
            className="w-10 h-10 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white flex items-center justify-center transition"
            title="New Chat"
          >
            <Plus size={20} />
          </button>

        </div>

        {/* Search */}

        <div className="relative">

          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search chats..."
            className={`w-full rounded-xl pl-10 pr-4 py-2.5 outline-none border ${
              darkMode
                ? "bg-slate-900 border-slate-800 text-white"
                : "bg-slate-100 border-slate-200"
            }`}
          />

        </div>

      </div>


      {/* Chat List */}

      <div className="flex-1 overflow-y-auto p-3">

        {filteredChats.length === 0 && (
          <div className="text-center py-10 text-slate-500">

            <MessageSquare
              size={30}
              className="mx-auto mb-3 opacity-50"
            />

            <p className="text-sm">
              No chats found
            </p>

          </div>
        )}


        {filteredChats.map((chat) => (

          <div
            key={chat.id}
            className={`relative group mb-2 rounded-xl transition ${
              chat.id === activeChat
                ? darkMode
                  ? "bg-slate-800"
                  : "bg-cyan-50"
                : darkMode
                ? "hover:bg-slate-900"
                : "hover:bg-slate-100"
            }`}
          >

            {editingId === chat.id ? (

              <div className="p-3">

                <input
                  autoFocus
                  value={editTitle}
                  onChange={(e) =>
                    setEditTitle(
                      e.target.value
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      saveRename();
                    }

                    if (e.key === "Escape") {
                      setEditingId(null);
                    }
                  }}
                  className={`w-full px-3 py-2 rounded-lg outline-none border ${
                    darkMode
                      ? "bg-slate-950 border-slate-700 text-white"
                      : "bg-white border-slate-200"
                  }`}
                />

                <div className="flex gap-2 mt-2">

                  <button
                    onClick={saveRename}
                    className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white text-xs py-2 rounded-lg"
                  >
                    Save
                  </button>

                  <button
                    onClick={() =>
                      setEditingId(null)
                    }
                    className="flex-1 bg-slate-700 text-white text-xs py-2 rounded-lg"
                  >
                    Cancel
                  </button>

                </div>

              </div>

            ) : (

              <>

                <button
                  onClick={() =>
                    onSelectChat(chat.id)
                  }
                  className="w-full text-left p-3 pr-12"
                >

                  <p className="font-medium truncate">
                    {chat.title}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {chat.time}
                  </p>

                </button>


                {/* Menu Button */}

                <button
                  onClick={(e) => {
                    e.stopPropagation();

                    setMenuId(
                      menuId === chat.id
                        ? null
                        : chat.id
                    );
                  }}
                  className="absolute right-2 top-3 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-slate-700"
                >
                  <MoreVertical size={18} />
                </button>


                {/* Menu */}

                {menuId === chat.id && (

                  <div
                    className={`absolute right-2 top-12 z-50 w-40 rounded-xl border shadow-xl p-1 ${
                      darkMode
                        ? "bg-slate-900 border-slate-700"
                        : "bg-white border-slate-200"
                    }`}
                  >

                    <button
                      onClick={() =>
                        startRename(chat)
                      }
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-slate-800"
                    >
                      <Pencil size={15} />
                      Rename
                    </button>

                    <button
                      onClick={() => {
                        setMenuId(null);
                        onDeleteChat(
                          chat.id
                        );
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>

                  </div>

                )}

              </>

            )}

          </div>

        ))}

      </div>

    </aside>
  );
}

export default ChatSidebar;