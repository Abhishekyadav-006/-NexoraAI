import { FiSearch, FiBell, FiLogOut, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

function Navbar() {
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);

  const user = JSON.parse(
    localStorage.getItem("nexora-user") || "null"
  );

  const logout = () => {
    localStorage.removeItem("neurodesk-token");
    localStorage.removeItem("nexora-user");

    navigate("/login", { replace: true });

    // App ko fresh authentication state dene ke liye
    window.location.reload();
  };

  return (
    <header className="h-20 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8">

      {/* Search */}
      <div className="flex items-center bg-slate-800 rounded-xl px-4 py-2 w-96">

        <FiSearch className="text-slate-400" />

        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent outline-none text-white ml-3 w-full placeholder:text-slate-500"
        />

      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">

        {/* Notification */}
        <button
          className="text-white text-xl hover:text-cyan-400 transition"
          title="Notifications"
        >
          <FiBell />
        </button>

        {/* Profile */}
        <div className="relative">

          <button
            onClick={() =>
              setShowProfile((prev) => !prev)
            }
            className="flex items-center gap-3"
          >

            {/* Avatar */}
            <div className="w-11 h-11 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold">
              {user?.name
                ?.charAt(0)
                .toUpperCase() || "U"}
            </div>

            {/* User Details */}
            <div className="text-left">

              <h3 className="text-white font-semibold">
                {user?.name || "User"}
              </h3>

              <p className="text-slate-400 text-sm">
                {user?.role || "Member"}
              </p>

            </div>

          </button>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className="absolute right-0 top-14 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">

              {/* User Info */}
              <div className="p-4 border-b border-slate-700">

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center font-bold text-white">
                    {user?.name
                      ?.charAt(0)
                      .toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0">

                    <p className="text-white font-semibold truncate">
                      {user?.name || "User"}
                    </p>

                    <p className="text-slate-400 text-xs truncate">
                      {user?.email || ""}
                    </p>

                  </div>

                </div>

                <div className="mt-3">

                  <span className="text-xs bg-cyan-500/20 text-cyan-400 px-3 py-1 rounded-lg">
                    {user?.role || "Member"}
                  </span>

                </div>

              </div>

              {/* Profile */}
              <button
                onClick={() => {
                  setShowProfile(false);
                  navigate("/settings");
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-700 transition"
              >
                <FiUser />
                Profile & Settings
              </button>

              {/* Logout */}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 transition border-t border-slate-700"
              >
                <FiLogOut />
                Logout
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}

export default Navbar;