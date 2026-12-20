import React from "react";
import { Link } from "react-router-dom";

const Icon = ({ name, size = 24, color = "currentColor" }) => {
  const icons = {
    ticket: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="7" height="13" rx="2" />
        <rect x="15" y="3" width="7" height="13" rx="2" />
        <line x1="6" y1="7" x2="6" y2="7.01" />
        <line x1="19" y1="7" x2="19" y2="7.01" />
      </svg>
    ),
    users: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    scan: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="10" rx="2" />
        <line x1="12" y1="7" x2="12" y2="17" />
        <path d="M1 15l2 2m4-2l2 2m4-2l2 2m4-2l2 2m4-2l2 2" />
      </svg>
    ),
    chart: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    arrowRight: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    clock: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    qr: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <rect x="8" y="8" width="3" height="3" />
        <rect x="13" y="8" width="3" height="3" />
        <rect x="8" y="13" width="3" height="3" />
        <rect x="13" y="13" width="3" height="3" />
      </svg>
    ),
  };
  return icons[name];
};

export default function LandingPage() {
  return (
    <div className="app" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="topbar">
        <Link to="/" className="brand" style={{ textDecoration: "none" }}>
          <Icon name="ticket" size="20" style={{ marginRight: 8, verticalAlign: "middle" }} />
          <span style={{ fontWeight: 700, fontSize: "1.25rem", letterSpacing: "-0.5px" }}>Stadium<span style={{ color: "var(--primary)" }}>Tickets</span></span>
        </Link>
        <nav className="nav">
          <Link className="btn btn-ghost btn-sm" to="/login">
            Log in
          </Link>
        </nav>
      </header>

      <main className="main" style={{ flex: 1 }}>
        <section className="hero" style={{ padding: "0 16px" }}>
          <div className="container" style={{ maxWidth: 900, textAlign: "center" }}>
            <span className="badge" style={{ background: "rgba(26, 115, 92, 0.1)", color: "var(--primary)", border: "1px solid rgba(26, 115, 92, 0.2)", display: "inline-block", marginBottom: 16 }}>
              <Icon name="ticket" size="14" style={{ marginRight: 6, verticalAlign: "middle" }} />
              Now booking for the 2026 season
            </span>
            <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)", margin: "0 0 20px", lineHeight: 1.1, letterSpacing: "-1px" }}>
              Grab your seat.<br /> Feel the game.
            </h1>
            <p className="muted" style={{ fontSize: "1.125rem", maxWidth: 640, margin: "0 auto 32px", lineHeight: 1.6, color: "#4b5563" }}>
              Pick a match, choose your seat on the live stadium map, and buy your ticket with a QR code.
              Gate staff scan tickets at the entrance and track sales by section.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link className="btn btn-large" to="/matches">
                Browse matches <Icon name="arrowRight" size="18" style={{ marginLeft: 8, verticalAlign: "middle" }} />
              </Link>
              <Link className="btn btn-outline btn-large" to="/login">
                Log in
              </Link>
            </div>
          </div>
        </section>

        <section style={{ padding: "64px 16px" }}>
          <div className="container" style={{ maxWidth: 1000 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 40 }}>
              <h2 style={{ fontSize: "1.75rem", margin: 0, letterSpacing: "-0.5px" }}>Built for two roles</h2>
              <p className="muted" style={{ margin: 0 }}>Choose how you experience the stadium.</p>
            </div>
            <div className="grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
              <div className="role-card">
                <div className="icon-wrap" style={{ background: "transparent", border: "none", boxShadow: "none", width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary)" }}>
                  <Icon name="ticket" size="26" />
                </div>
                <h3 style={{ margin: "16px 0 10px", fontSize: "1.15rem" }}>Fan</h3>
                <ul className="feature-list">
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> View upcoming matches</li>
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> Pick a seat on the stadium map</li>
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> Buy tickets (max 4 per match)</li>
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> View tickets & QR codes</li>
                </ul>
              </div>
              <div className="role-card">
                <div className="icon-wrap" style={{ background: "transparent", border: "none", boxShadow: "none", width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary)" }}>
                  <Icon name="scan" size="26" />
                </div>
                <h3 style={{ margin: "16px 0 10px", fontSize: "1.15rem" }}>Gate staff</h3>
                <ul className="feature-list">
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> Create matches and seats</li>
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> Scan QR codes at the gate</li>
                  <li><Icon name="check" size="16" style={{ marginRight: 8, verticalAlign: "middle", color: "var(--primary)" }} /> Sales analytics per section</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section style={{ background: "#f8fafc", padding: "64px 16px" }}>
          <div className="container" style={{ maxWidth: 1000 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 40 }}>
              <h2 style={{ fontSize: "1.75rem", margin: 0, letterSpacing: "-0.5px" }}>How it works</h2>
              <p className="muted" style={{ margin: 0 }}>From sign-up to the gate, in three steps.</p>
            </div>
            <div className="grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
              <div className="step-card">
                <div className="step-number" style={{ width: 32, height: 32, borderRadius: 8, background: "var(--primary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.95rem", marginBottom: 14 }}>1</div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.15rem" }}>Sign up</h3>
                <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>Create an account as a fan or gate staff.</p>
              </div>
              <div className="step-card">
                <div className="step-number" style={{ width: 32, height: 32, borderRadius: 8, background: "var(--primary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.95rem", marginBottom: 14 }}>2</div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.15rem" }}>Pick a seat</h3>
                <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>Browse matches and choose your seat on the map.</p>
              </div>
              <div className="step-card">
                <div className="step-number" style={{ width: 32, height: 32, borderRadius: 8, background: "var(--primary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.95rem", marginBottom: 14 }}>3</div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.15rem" }}>Get your ticket</h3>
                <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>Buy your ticket and show the QR code at the gate.</p>
              </div>
            </div>
          </div>
        </section>

        <section style={{ padding: "64px 16px" }}>
          <div className="container" style={{ maxWidth: 600, textAlign: "center" }}>
            <h2 style={{ fontSize: "1.75rem", margin: "0 0 16px", letterSpacing: "-0.5px" }}>Ready to start?</h2>
            <p className="muted" style={{ margin: "0 0 24px" }}>Browse upcoming matches and grab your seat.</p>
            <Link className="btn btn-large" to="/matches">
              Browse matches <Icon name="arrowRight" size="18" style={{ marginLeft: 8, verticalAlign: "middle" }} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Stadium Ticket Booking System — demo project</span>
      </footer>
    </div>
  );
}
