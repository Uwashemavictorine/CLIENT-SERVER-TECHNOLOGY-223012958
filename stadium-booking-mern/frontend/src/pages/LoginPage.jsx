import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("fan");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const data = await api.signup({ email, password, fullName, role });
        login(data.token, data.user);
        nav("/matches");
      } else {
        const data = await api.login({ email, password });
        login(data.token, data.user);
        nav("/matches");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="auth-card">
        <div className="auth-intro">
          <span className="eyebrow">YOUR MATCHDAY STARTS HERE</span>
          <h1>{mode === "login" ? "Welcome back." : "Join the crowd."}</h1>
          <p className="muted">
            {mode === "login"
              ? "Sign in to book tickets or manage gate scanning."
              : "Sign up as a fan to buy tickets, or as gate staff to scan tickets."}
          </p>
        </div>

        {error && <div className="card error" style={{ padding: 12 }}>{error}</div>}
        {message && <div className="card success" style={{ padding: 12 }}>{message}</div>}

        <form className="form" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <>
              <label>
                Full name
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                />
              </label>
              <label>
                Role
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="fan">Fan (buy tickets)</option>
                  <option value="gate_staff">Gate staff (scan tickets)</option>
                </select>
              </label>
            </>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="At least 6 characters"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </label>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setMode("login"); setError(""); setMessage(""); }}>
                Log in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
