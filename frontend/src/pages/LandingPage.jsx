import React from "react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="app" style={{ minHeight: "100vh" }}>
      <header className="topbar">
        <Link to="/" className="brand">🏟️ Stadium Tickets</Link>
        <nav className="nav">
          <Link className="btn btn-ghost btn-sm" to="/login">
            Log in
          </Link>
        </nav>
      </header>

      <main className="main">
        <section className="container" style={{ textAlign: "center", padding: "60px 16px" }}>
          <h1 style={{ fontSize: "2.5rem", margin: "0 0 16px" }}>Book your seat at the stadium.</h1>
          <p className="muted" style={{ fontSize: "1.1rem", maxWidth: 600, margin: "0 auto 28px" }}>
            Pick a match, choose your seat on the stadium map, and buy your ticket with a QR code.
            Gate staff can scan tickets at the entrance and view sales analytics.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="btn" to="/matches">Browse matches</Link>
            <Link className="btn btn-ghost" to="/login">Log in</Link>
          </div>
        </section>

        <section style={{ background: "#fff", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
          <div className="container" style={{ padding: "40px 16px" }}>
            <h2 style={{ textAlign: "center", margin: "0 0 8px", fontSize: "1.5rem" }}>Two ways to use the app</h2>
            <p className="muted" style={{ textAlign: "center", margin: "0 0 32px" }}></p>
            <div className="grid" style={{ maxWidth: 900, margin: "0 auto" }}>
              <div className="card" style={{ textAlign: "center" }}>
                <h3 style={{ margin: "0 0 10px" }}>🎟️ Fan</h3>
                <ul style={{ textAlign: "left", margin: 0, paddingLeft: 18, color: "var(--muted)", lineHeight: 1.6 }}>
                  <li>View upcoming matches</li>
                  <li>Pick a seat on the stadium map</li>
                  <li>Buy tickets (max 4 per match)</li>
                  <li>View your tickets & QR codes</li>
                </ul>
              </div>
              <div className="card" style={{ textAlign: "center" }}>
                <h3 style={{ margin: "0 0 10px" }}>🚪 Gate staff</h3>
                <ul style={{ textAlign: "left", margin: 0, paddingLeft: 18, color: "var(--muted)", lineHeight: 1.6 }}>
                  <li>Create matches and seats</li>
                  <li>Scan ticket QR codes at the gate</li>
                  <li>View sales analytics per section</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="container" style={{ padding: "48px 16px" }}>
          <h2 style={{ textAlign: "center", margin: "0 0 10px", fontSize: "1.5rem" }}>How it works</h2>
          <div className="grid" style={{ maxWidth: 900, margin: "0 auto" }}>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", marginBottom: 10 }}>1</div>
              <h3 style={{ margin: "0 0 10px" }}>Sign up</h3>
              <p className="muted">Create an account as a fan or gate staff.</p>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", marginBottom: 10 }}>2</div>
              <h3 style={{ margin: "0 0 10px" }}>Pick a match</h3>
              <p className="muted">Browse matches and choose your seat.</p>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2rem", marginBottom: 10 }}>3</div>
              <h3 style={{ margin: "0 0 10px" }}>Get your ticket</h3>
              <p className="muted">Buy your ticket and show the QR code at the gate.</p>
            </div>
          </div>
        </section>

        <section style={{ background: "var(--bg)", padding: "48px 16px" }}>
          <div className="container" style={{ textAlign: "center" }}>
            <h2 style={{ margin: "0 0 16px", fontSize: "1.5rem" }}>Ready to start?</h2>
            <Link className="btn" to="/matches">Browse matches</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
