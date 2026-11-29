import { Routes, Route, Navigate } from "react-router-dom";

// ==========================================
// PAGE IMPORTS
// ==========================================

import Dashboard from "../pages/Dashboard/Dashboard";
import AIChat from "../pages/AIChat/AIChat";
import ImageStudio from "../pages/ImageStudio/ImageStudio";
import Analytics from "../pages/Analytics/Analytics";
import Team from "../pages/Team/Team";
import Settings from "../pages/Settings/Settings";

import Login from "../pages/Login/Login";
import Signup from "../pages/Login/Signup";

// ==========================================
// PROTECTED ROUTE
// ==========================================

function ProtectedRoute({
  children,
  isAuthenticated,
}) {
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return children;
}

// ==========================================
// PUBLIC ROUTE
// ==========================================

function PublicRoute({
  children,
  isAuthenticated,
}) {
  if (isAuthenticated) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return children;
}

// ==========================================
// APP ROUTES
// ==========================================

function AppRoutes({
  isAuthenticated,
  setIsAuthenticated,
}) {
  return (
    <Routes>

      {/* ============================== */}
      {/* LOGIN */}
      {/* ============================== */}

      <Route
        path="/login"
        element={
          <PublicRoute
            isAuthenticated={isAuthenticated}
          >
            <Login
              setIsAuthenticated={setIsAuthenticated}
            />
          </PublicRoute>
        }
      />

      {/* ============================== */}
      {/* SIGNUP */}
      {/* ============================== */}

      <Route
        path="/signup"
        element={
          <PublicRoute
            isAuthenticated={isAuthenticated}
          >
            <Signup
              setIsAuthenticated={setIsAuthenticated}
            />
          </PublicRoute>
        }
      />

      {/* ============================== */}
      {/* DASHBOARD */}
      {/* ============================== */}

      <Route
        path="/"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
          >
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* ============================== */}
      {/* AI CHAT */}
      {/* ============================== */}

      <Route
        path="/chat"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
          >
            <AIChat />
          </ProtectedRoute>
        }
      />

      {/* ============================== */}
      {/* IMAGE STUDIO */}
      {/* ============================== */}

      <Route
        path="/image"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
          >
            <ImageStudio />
          </ProtectedRoute>
        }
      />

      {/* ============================== */}
      {/* ANALYTICS */}
      {/* ============================== */}

      <Route
        path="/analytics"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
          >
            <Analytics />
          </ProtectedRoute>
        }
      />

      {/* ============================== */}
      {/* TEAM */}
      {/* ============================== */}

      <Route
        path="/team"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
          >
            <Team />
          </ProtectedRoute>
        }
      />

      {/* ============================== */}
      {/* SETTINGS */}
      {/* ============================== */}

      <Route
        path="/settings"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
          >
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* ============================== */}
      {/* UNKNOWN ROUTE */}
      {/* ============================== */}

      <Route
        path="*"
        element={
          <Navigate
            to={
              isAuthenticated
                ? "/"
                : "/login"
            }
            replace
          />
        }
      />

    </Routes>
  );
}

export default AppRoutes;