import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="container" style={{ maxWidth: 520, margin: "80px auto" }}>
      <div className="card">
        <h1 style={{ fontSize: "3rem", margin: "0 0 12px" }}>404</h1>
          <p className="muted" style={{ fontSize: "1.15rem", margin: "0 0 16px" }}>
          Page not found.
        </p>
        <p className="muted">The page you're looking for doesn't exist.</p>
        <div style={{ marginTop: 24 }}>
          <Link className="btn" to="/matches">Back to matches</Link>
        </div>
      </div>
    </div>
  );
}
