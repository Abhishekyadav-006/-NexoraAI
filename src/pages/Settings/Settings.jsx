import { useEffect, useState } from "react";
import {
  Save,
  Lock,
  LogOut,
  Trash2,
  User,
  Bell,
  Moon,
  X,
  Check,
  Shield,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

function Settings() {
  const { darkMode, toggleTheme } = useTheme();

  // =========================
  // USER
  // =========================

  const [user, setUser] = useState(() => {
    const savedUser =
      localStorage.getItem("nexora-user");

    return savedUser
      ? JSON.parse(savedUser)
      : null;
  });

  const [name, setName] = useState(
    user?.name || ""
  );

  const [email, setEmail] = useState(
    user?.email || ""
  );

  // =========================
  // NOTIFICATIONS
  // =========================

  const [notifications, setNotifications] =
    useState(() => {
      const saved =
        localStorage.getItem(
          "nexora-notifications"
        );

      return saved !== null
        ? JSON.parse(saved)
        : true;
    });

  const [emailAlerts, setEmailAlerts] =
    useState(() => {
      const saved =
        localStorage.getItem(
          "nexora-email-alerts"
        );

      return saved !== null
        ? JSON.parse(saved)
        : true;
    });

  // =========================
  // UI STATES
  // =========================

  const [saved, setSaved] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [showDelete, setShowDelete] =
    useState(false);

  const [showLogout, setShowLogout] =
    useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  // =========================
  // SAVE SETTINGS
  // =========================

  const saveSettings = () => {
    const updatedUser = {
      ...user,
      name: name.trim(),
      email: email.trim(),
    };

    localStorage.setItem(
      "nexora-user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);

    localStorage.setItem(
      "nexora-notifications",
      JSON.stringify(notifications)
    );

    localStorage.setItem(
      "nexora-email-alerts",
      JSON.stringify(emailAlerts)
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  // =========================
  // CHANGE PASSWORD
  // =========================

  const changePassword = () => {
    if (!currentPassword.trim()) {
      alert("Enter your current password.");
      return;
    }

    if (!newPassword.trim()) {
      alert("Enter a new password.");
      return;
    }

    if (newPassword.length < 6) {
      alert(
        "New password must be at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    /*
      NOTE:
      Password is NOT being changed on the server yet.
      We will connect this to the backend later.
    */

    alert(
      "Password validation successful. Backend password update will be connected next."
    );

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setShowPassword(false);
  };

  // =========================
  // LOGOUT
  // =========================

  const logout = () => {
    localStorage.removeItem("neurodesk-token");
    localStorage.removeItem("nexora-user");

    window.location.href = "/login";
  };

  // =========================
  // DELETE ACCOUNT
  // =========================

  const deleteAccount = () => {
    /*
      Backend account deletion is not implemented yet.
      For now we clear local session.
    */

    localStorage.removeItem("neurodesk-token");
    localStorage.removeItem("nexora-user");

    localStorage.removeItem(
      "nexora-notifications"
    );

    localStorage.removeItem(
      "nexora-email-alerts"
    );

    window.location.href = "/login";
  };

  // =========================
  // AVATAR
  // =========================

  const avatar =
    name?.charAt(0)?.toUpperCase() || "U";

  // =========================
  // UI
  // =========================

  return (
    <div
      className={`min-h-screen p-6 md:p-10 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >

      {/* ================= HEADER ================= */}

      <div className="mb-10">

        <p className="text-cyan-400 font-semibold mb-2">
          NEXORA AI
        </p>

        <h1 className="text-4xl font-bold">
          Settings
        </h1>

        <p
          className={`mt-2 ${
            darkMode
              ? "text-slate-400"
              : "text-slate-500"
          }`}
        >
          Manage your account and application
          preferences.
        </p>

      </div>

      <div className="max-w-5xl space-y-6">

        {/* ================= PROFILE ================= */}

        <div
          className={`border rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <div className="flex items-center gap-3 mb-1">

            <User
              size={22}
              className="text-cyan-400"
            />

            <h2 className="text-xl font-bold">
              Profile
            </h2>

          </div>

          <p
            className={`text-sm mt-1 mb-6 ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            Update your personal information.
          </p>

          {/* Avatar */}

          <div className="flex items-center gap-5 mb-8">

            <div className="w-20 h-20 rounded-full bg-cyan-500 flex items-center justify-center text-3xl font-bold text-white">
              {avatar}
            </div>

            <div>

              <h3 className="font-semibold text-lg">
                {name || "User"}
              </h3>

              <p
                className={`text-sm ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }`}
              >
                {user?.role || "Member"}
              </p>

              {user?.role === "Owner" && (
                <span className="text-xs text-cyan-400">
                  👑 Workspace Owner
                </span>
              )}

            </div>

          </div>

          {/* Fields */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>

              <label
                className={`block text-sm mb-2 ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }`}
              >
                Name
              </label>

              <input
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                className={`w-full border rounded-xl px-4 py-3 outline-none ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-white focus:border-cyan-500"
                    : "bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500"
                }`}
              />

            </div>

            <div>

              <label
                className={`block text-sm mb-2 ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }`}
              >
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                className={`w-full border rounded-xl px-4 py-3 outline-none ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-white focus:border-cyan-500"
                    : "bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500"
                }`}
              />

            </div>

          </div>

        </div>

        {/* ================= APPEARANCE ================= */}

        <div
          className={`border rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <div className="flex items-center gap-3">

            <Moon
              size={22}
              className="text-cyan-400"
            />

            <h2 className="text-xl font-bold">
              Appearance
            </h2>

          </div>

          <p
            className={`text-sm mt-1 mb-6 ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            Customize how Nexora AI looks.
          </p>

          <div
            className={`flex items-center justify-between rounded-xl p-4 ${
              darkMode
                ? "bg-slate-800/60"
                : "bg-slate-100"
            }`}
          >

            <div>

              <p className="font-medium">
                Dark Mode
              </p>

              <p className="text-sm text-slate-500">
                {darkMode
                  ? "Nexora AI is using dark mode."
                  : "Nexora AI is using light mode."}
              </p>

            </div>

            <button
              onClick={toggleTheme}
              className={`w-14 h-7 rounded-full transition ${
                darkMode
                  ? "bg-cyan-500"
                  : "bg-slate-600"
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full transition-transform ${
                  darkMode
                    ? "translate-x-7"
                    : "translate-x-0.5"
                }`}
              />
            </button>

          </div>

        </div>

        {/* ================= NOTIFICATIONS ================= */}

        <div
          className={`border rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <div className="flex items-center gap-3">

            <Bell
              size={22}
              className="text-cyan-400"
            />

            <h2 className="text-xl font-bold">
              Notifications
            </h2>

          </div>

          <p
            className={`text-sm mt-1 mb-6 ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            Control how Nexora AI notifies you.
          </p>

          {/* Push */}

          <div
            className={`flex items-center justify-between py-4 border-b ${
              darkMode
                ? "border-slate-800"
                : "border-slate-200"
            }`}
          >

            <div>

              <p className="font-medium">
                Push Notifications
              </p>

              <p className="text-sm text-slate-500">
                Receive notifications about your AI
                activity.
              </p>

            </div>

            <button
              onClick={() =>
                setNotifications(!notifications)
              }
              className={`w-14 h-7 rounded-full transition ${
                notifications
                  ? "bg-cyan-500"
                  : "bg-slate-600"
              }`}
            >

              <div
                className={`w-6 h-6 bg-white rounded-full transition-transform ${
                  notifications
                    ? "translate-x-7"
                    : "translate-x-0.5"
                }`}
              />

            </button>

          </div>

          {/* Email */}

          <div className="flex items-center justify-between py-4">

            <div>

              <p className="font-medium">
                Email Alerts
              </p>

              <p className="text-sm text-slate-500">
                Receive important account updates by
                email.
              </p>

            </div>

            <button
              onClick={() =>
                setEmailAlerts(!emailAlerts)
              }
              className={`w-14 h-7 rounded-full transition ${
                emailAlerts
                  ? "bg-cyan-500"
                  : "bg-slate-600"
              }`}
            >

              <div
                className={`w-6 h-6 bg-white rounded-full transition-transform ${
                  emailAlerts
                    ? "translate-x-7"
                    : "translate-x-0.5"
                }`}
              />

            </button>

          </div>

        </div>

        {/* ================= SECURITY ================= */}

        <div
          className={`border rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <div className="flex items-center gap-3 mb-1">

            <Shield
              size={22}
              className="text-cyan-400"
            />

            <h2 className="text-xl font-bold">
              Security
            </h2>

          </div>

          <p
            className={`text-sm mt-1 mb-6 ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            Manage your account security.
          </p>

          <button
            onClick={() =>
              setShowPassword(true)
            }
            className={`flex items-center gap-2 px-5 py-3 rounded-xl transition ${
              darkMode
                ? "bg-slate-800 hover:bg-slate-700"
                : "bg-slate-100 hover:bg-slate-200"
            }`}
          >
            <Lock size={18} />
            Change Password
          </button>

        </div>

        {/* ================= SAVE ================= */}

        <div
          className={`flex flex-col sm:flex-row items-center justify-between gap-4 border rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <div>

            {saved ? (
              <p className="text-emerald-400 flex items-center gap-2">
                <Check size={18} />
                Settings saved successfully
              </p>
            ) : (
              <p className="text-slate-500 text-sm">
                Save your profile and notification
                preferences.
              </p>
            )}

          </div>

          <button
            onClick={saveSettings}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white px-7 py-3 rounded-xl font-semibold transition"
          >
            <Save size={18} />
            Save Changes
          </button>

        </div>

        {/* ================= LOGOUT ================= */}

        <div
          className={`border rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >

          <h2 className="text-xl font-bold">
            Session
          </h2>

          <p className="text-slate-500 text-sm mt-1 mb-5">
            Sign out from your NeuroDesk AI account.
          </p>

          <button
            onClick={() => setShowLogout(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-5 py-3 rounded-xl transition"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

        {/* ================= DANGER ZONE ================= */}

        <div
          className={`border border-red-900/50 rounded-2xl p-6 ${
            darkMode
              ? "bg-slate-900"
              : "bg-white"
          }`}
        >

          <h2 className="text-xl font-bold text-red-400">
            Danger Zone
          </h2>

          <p className="text-slate-500 text-sm mt-1 mb-5">
            These actions can affect your account.
          </p>

          <button
            onClick={() => setShowDelete(true)}
            className="flex items-center gap-2 border border-red-500/50 text-red-400 hover:bg-red-500/10 px-5 py-3 rounded-xl transition"
          >
            <Trash2 size={18} />
            Delete Account
          </button>

        </div>

      </div>

      {/* ================= PASSWORD MODAL ================= */}

      {showPassword && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-5 z-50">

          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
          >

            <div className="flex items-center justify-between mb-6">

              <div>
                <h2 className="text-2xl font-bold">
                  Change Password
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Update your account password.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowPassword(false)
                }
                className="text-slate-400 hover:text-white"
              >
                <X size={22} />
              </button>

            </div>

            <div className="space-y-4">

              <input
                type="password"
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
                placeholder="Current password"
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 outline-none focus:border-cyan-500"
              />

              <input
                type="password"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
                placeholder="New password"
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 outline-none focus:border-cyan-500"
              />

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                placeholder="Confirm new password"
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 outline-none focus:border-cyan-500"
              />

            </div>

            <div className="flex gap-3 mt-6">

              <button
                onClick={() =>
                  setShowPassword(false)
                }
                className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-xl"
              >
                Cancel
              </button>

              <button
                onClick={changePassword}
                className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-xl font-semibold"
              >
                Update Password
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================= LOGOUT MODAL ================= */}

      {showLogout && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-5 z-50">

          <div
            className={`w-full max-w-md rounded-2xl border p-6 ${
              darkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
          >

            <h2 className="text-2xl font-bold">
              Logout?
            </h2>

            <p className="text-slate-500 mt-2">
              Are you sure you want to logout from
              NeuroDesk AI?
            </p>

            <div className="flex gap-3 mt-6">

              <button
                onClick={() =>
                  setShowLogout(false)
                }
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl"
              >
                Cancel
              </button>

              <button
                onClick={logout}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold"
              >
                Logout
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================= DELETE MODAL ================= */}

      {showDelete && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-5 z-50">

          <div
            className={`w-full max-w-md rounded-2xl border p-6 ${
              darkMode
                ? "bg-slate-900 border-red-900/50"
                : "bg-white border-red-200"
            }`}
          >

            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mb-4">
              <Trash2 size={24} />
            </div>

            <h2 className="text-2xl font-bold">
              Delete Account?
            </h2>

            <p className="text-slate-500 mt-2">
              This action cannot be undone. Are you
              sure you want to continue?
            </p>

            <div className="flex gap-3 mt-6">

              <button
                onClick={() =>
                  setShowDelete(false)
                }
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl"
              >
                Cancel
              </button>

              <button
                onClick={deleteAccount}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold"
              >
                Delete Account
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Settings;