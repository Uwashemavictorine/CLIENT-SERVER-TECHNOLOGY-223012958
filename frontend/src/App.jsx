import React from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/auth";
import { ProtectedRoute } from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import MatchesPage from "./pages/MatchesPage";
import MatchDetailPage from "./pages/MatchDetailPage";
import MyTicketsPage from "./pages/MyTicketsPage";
import ScanPage from "./pages/ScanPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LandingPage from "./pages/LandingPage";

export default function App() {
  const { token, profile, signOut, loading } = useAuth();

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">🏟️ Stadium Tickets</Link>
        <nav className="nav">
          {token && <NavLink to="/matches">Matches</NavLink>}
          {token && profile?.role === "fan" && <NavLink to="/my-tickets">My Tickets</NavLink>}
          {token && profile?.role === "gate_staff" && <NavLink to="/scan">Scan</NavLink>}
          {token && profile?.role === "gate_staff" && <NavLink to="/analytics">Analytics</NavLink>}
        </nav>
        <div className="auth-area">
          {loading ? (
            <span className="muted">...</span>
          ) : token ? (
            <>
              <span className="user-badge">
                {profile?.full_name || profile?.email || "User"}{" "}
                <span className="role">{profile?.role}</span>
              </span>
              <button className="btn btn-ghost" onClick={signOut}>Log out</button>
            </>
          ) : (
            <Link className="btn" to="/login">Log in</Link>
          )}
        </div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/matches"
            element={
              <ProtectedRoute>
                <MatchesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/matches/:id"
            element={
              <ProtectedRoute>
                <MatchDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-tickets"
            element={
              <ProtectedRoute roles={["fan"]}>
                <MyTicketsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scan"
            element={
              <ProtectedRoute roles={["gate_staff"]}>
                <ScanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute roles={["gate_staff"]}>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="footer">
        <span>Stadium Ticket Booking System — demo project</span>
      </footer>
    </div>
  );
}
