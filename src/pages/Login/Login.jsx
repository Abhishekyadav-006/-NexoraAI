import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login({ setIsAuthenticated }) {
  const navigate = useNavigate();

  const [isSignup, setIsSignup] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const API_URL = "http://localhost:5000";

  // ==========================================
  // LOGIN
  // ==========================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Login failed."
        );
      }

      // Save token
      localStorage.setItem(
        "neurodesk-token",
        data.token
      );

      // Save user
      localStorage.setItem(
        "neurodesk-user",
        JSON.stringify(data.user)
      );

      // Update app state
      setIsAuthenticated(true);

      // Dashboard
      navigate("/", {
        replace: true,
      });

    } catch (error) {
      console.error("Login Error:", error);

      setError(
        error.message ||
        "Something went wrong during login."
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // SIGNUP
  // ==========================================

  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      setError(
        "Name, email and password are required."
      );
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/signup`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Account creation failed."
        );
      }

      // Save token
      localStorage.setItem(
        "neurodesk-token",
        data.token
      );

      // Save user
      localStorage.setItem(
        "neurodesk-user",
        JSON.stringify(data.user)
      );

      setIsAuthenticated(true);

      setSuccess(
        "Account created successfully!"
      );

      // Open dashboard
      setTimeout(() => {
        navigate("/", {
          replace: true,
        });
      }, 500);

    } catch (error) {
      console.error("Signup Error:", error);

      setError(
        error.message ||
        "Something went wrong during signup."
      );

    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // SWITCH LOGIN / SIGNUP
  // ==========================================

  const switchMode = () => {
    setIsSignup(!isSignup);

    setError("");
    setSuccess("");

    setName("");
    setEmail("");
    setPassword("");
  };


  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-5 py-10">

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">

        {/* LOGO */}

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

            {isSignup
              ? "Create your workspace account"
              : "Sign in to your workspace"}

          </p>

        </div>


        {/* ERROR */}

        {error && (

          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 mb-5 text-sm">

            {error}

          </div>

        )}


        {/* SUCCESS */}

        {success && (

          <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl p-3 mb-5 text-sm">

            {success}

          </div>

        )}


        {/* FORM */}

        <form
          onSubmit={
            isSignup
              ? handleSignup
              : handleLogin
          }
          className="space-y-5"
        >

          {/* NAME - SIGNUP ONLY */}

          {isSignup && (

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
                className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500"
              />

            </div>

          )}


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
              placeholder="your@email.com"
              autoComplete="email"
              className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500"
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
              placeholder={
                isSignup
                  ? "Minimum 6 characters"
                  : "Enter your password"
              }
              autoComplete={
                isSignup
                  ? "new-password"
                  : "current-password"
              }
              className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500"
            />

          </div>


          {/* SUBMIT */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
          >

            {loading
              ? isSignup
                ? "Creating Account..."
                : "Signing In..."
              : isSignup
                ? "Create Account"
                : "Sign In"}

          </button>

        </form>


        {/* SWITCH MODE */}

        <div className="text-center mt-6">

          <p className="text-sm text-slate-400">

            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}

          </p>

          <button
            onClick={switchMode}
            disabled={loading}
            className="text-cyan-400 hover:text-cyan-300 font-semibold mt-2"
          >

            {isSignup
              ? "Sign In"
              : "Create Account"}

          </button>

        </div>


        {/* INFO */}

        <div className="mt-6 p-4 bg-slate-800/70 border border-slate-700 rounded-xl">

          <p className="text-xs text-slate-400 leading-relaxed">

            First create an account. Your workspace
            and team information will be securely saved
            in MongoDB. After logout, you can login
            again with the same email and password.

          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;