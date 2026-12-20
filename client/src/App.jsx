import Navbar from "./components/Navbar";
import RouteMeta from "./components/RouteMeta";

import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import { useEffect } from "react";

import { Toaster } from "react-hot-toast";

const App = () => {
  const { authUser, checkAuth } = useAuthStore();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div data-theme={theme}>
      <RouteMeta />
      <Navbar />

      <main>
        <Routes>
          <Route
            path="/"
            element={authUser ? <HomePage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/signup"
            element={!authUser ? <SignUpPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/login"
            element={!authUser ? <LoginPage /> : <Navigate to="/" replace />}
          />
          <Route path="/settings" element={<SettingsPage />} />
          <Route
            path="/profile"
            element={authUser ? <ProfilePage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="*"
            element={
              <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center gap-4">
                <h1 className="text-2xl font-bold">Page not found</h1>
                <p className="text-base-content/70">
                  The page you are looking for does not exist.
                </p>
                <Link to={authUser ? "/" : "/login"} className="btn btn-primary btn-sm">
                  {authUser ? "Back to chats" : "Go to sign in"}
                </Link>
              </div>
            }
          />
        </Routes>
      </main>

      <Toaster />
    </div>
  );
};
export default App;
