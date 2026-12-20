import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

export function ProtectedRoute({ children, roles }) {
  const { loading, token, role } = useAuth();
  if (loading) return <div className="container"><p className="muted">Loading...</p></div>;
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <div className="container"><div className="card error">You do not have permission to view this page.</div></div>;
  return children;
}
