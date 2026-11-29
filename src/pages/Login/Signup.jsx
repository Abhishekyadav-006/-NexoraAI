import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Signup({ setIsAuthenticated }) {
  const navigate = useNavigate();

  // ==============================
  // STATES
  // ==============================

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==============================
  // HANDLE SIGNUP
  // ==============================

  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");

    // ------------------------------
    // VALIDATION
    // ------------------------------

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // ------------------------------
      // API CALL
      // ------------------------------

      const response = await fetch(
        "http://localhost:5000/api/auth/signup",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: password,
          }),
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "Server returned an invalid response."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Failed to create account."
        );
      }

      // ------------------------------
      // SAVE TOKEN
      // IMPORTANT:
      // Same key everywhere
      // ------------------------------

      localStorage.setItem(
        "neurodesk-token",
        data.token
      );

      // ------------------------------
      // SAVE USER
      // ------------------------------

      localStorage.setItem(
        "neurodesk-user",
        JSON.stringify(data.user)
      );

      // ------------------------------
      // UPDATE AUTH STATE
      // ------------------------------

      if (setIsAuthenticated) {
        setIsAuthenticated(true);
      }

      console.log(
        "✅ Account created successfully:",
        data.user
      );

      // ------------------------------
      // REDIRECT
      // ------------------------------

      navigate("/", {
        replace: true,
      });

    } catch (error) {
      console.error(
        "❌ Signup Error:",
        error
      );

      setError(
        error.message ||
        "Something went wrong while creating your account."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // UI
  // ==============================

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-5 py-10">

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">

        {/* ========================= */}
        {/* LOGO */}
        {/* ========================= */}

        <div className="text-center mb-8">

          <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/20 flex items-center justify-center mb-4">
            <span className="text-3xl">
              🧠
            </span>
          </div>

          <h1 className="text-3xl font-bold text-cyan-400">
            NeuroDesk AI
          </h1>

          <p className="text-slate-400 mt-2">
            Create your workspace account
          </p>

        </div>

        {/* ========================= */}
        {/* ERROR */}
        {/* ========================= */}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 mb-5 text-sm">
            {error}
          </div>
        )}

        {/* ========================= */}
        {/* FORM */}
        {/* ========================= */}

        <form
          onSubmit={handleSignup}
          className="space-y-5"
        >

          {/* NAME */}

          <div>

            <label className="text-sm text-slate-400">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="Enter your full name"
              autoComplete="name"
              disabled={loading}
              className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500 disabled:opacity-60"
            />

          </div>

          {/* EMAIL */}

          <div>

            <label className="text-sm text-slate-400">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
              className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500 disabled:opacity-60"
            />

          </div>

          {/* PASSWORD */}

          <div>

            <label className="text-sm text-slate-400">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              disabled={loading}
              className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500 disabled:opacity-60"
            />

          </div>

          {/* CONFIRM PASSWORD */}

          <div>

            <label className="text-sm text-slate-400">
              Confirm Password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              disabled={loading}
              className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500 disabled:opacity-60"
            />

          </div>

          {/* SUBMIT BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>

        {/* ========================= */}
        {/* LOGIN LINK */}
        {/* ========================= */}

        <div className="mt-6 text-center">

          <p className="text-sm text-slate-400">

            Already have an account?

            <Link
              to="/login"
              className="ml-2 text-cyan-400 hover:text-cyan-300 font-semibold"
            >
              Sign In
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}

export default Signup;