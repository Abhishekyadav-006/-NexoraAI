import { useState } from "react";
import { useLocation } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import AppRoutes from "./routes/AppRoutes";

import {
  ThemeProvider,
  useTheme,
} from "./context/ThemeContext";


function AppContent() {
  const { darkMode } = useTheme();
  const location = useLocation();

  // ==========================================
  // AUTH STATE
  // ==========================================

  const [isAuthenticated, setIsAuthenticated] =
    useState(() => {
      return Boolean(
        localStorage.getItem("neurodesk-token")
      );
    });


  // ==========================================
  // LOGIN + SIGNUP PAGES
  // ==========================================

  if (
    location.pathname === "/login" ||
    location.pathname === "/signup"
  ) {
    return (
      <div
        className={`min-h-screen ${
          darkMode
            ? "bg-slate-950 text-white"
            : "bg-slate-100 text-slate-900"
        }`}
      >
        <AppRoutes
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
        />
      </div>
    );
  }


  // ==========================================
  // USER NOT AUTHENTICATED
  // ==========================================

  if (!isAuthenticated) {
    return (
      <div
        className={`min-h-screen ${
          darkMode
            ? "bg-slate-950 text-white"
            : "bg-slate-100 text-slate-900"
        }`}
      >
        <AppRoutes
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
        />
      </div>
    );
  }


  // ==========================================
  // MAIN APPLICATION
  // ==========================================

  return (
    <div
      className={`flex min-h-screen ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >

      {/* SIDEBAR */}

      <Sidebar />


      {/* MAIN CONTENT */}

      <div className="flex-1 flex flex-col min-w-0">

        {/* NAVBAR */}

        <Navbar />


        {/* PAGES */}

        <main className="flex-1 overflow-auto">
          <AppRoutes
            isAuthenticated={isAuthenticated}
            setIsAuthenticated={setIsAuthenticated}
          />
        </main>

      </div>

    </div>
  );
}


function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}


export default App;