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
import LandingPage from "./pages/LandingPage";

export default function App() {
  const { token, user, loading, signOut } = useAuth();

  return (
    <div className="app">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">ST</span>
          <span>Stadium<span className="brand-light">Tickets</span></span>
        </Link>
        <nav className="nav">
          {token && <NavLink to="/matches">Matches</NavLink>}
          {token && user?.role === "fan" && <NavLink to="/my-tickets">My Tickets</NavLink>}
          {token && user?.role === "gate_staff" && <NavLink to="/scan">Scan</NavLink>}
          {token && user?.role === "gate_staff" && <NavLink to="/analytics">Analytics</NavLink>}
        </nav>
        <div className="auth-area">
          {loading ? (
            <span className="muted">...</span>
          ) : token ? (
            <>
              <span className="user-badge">
                {user?.fullName || user?.email || "User"} <span className="role">{user?.role}</span>
              </span>
              <button className="btn btn-ghost" onClick={signOut}>
                Log out
              </button>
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
          <Route path="*" element={<div className="container"><div className="card empty-state"><span className="eyebrow">404 · NOT FOUND</span><h1>This page is out of bounds</h1><p className="muted">The page you’re looking for doesn’t exist.</p><Link className="btn" to="/">Back to safety</Link></div></div>} />
        </Routes>
      </main>

      <footer className="footer">
        <span>Stadium Tickets <span aria-hidden="true">·</span> Your seat is waiting.</span>
      </footer>
    </div>
  );
}
