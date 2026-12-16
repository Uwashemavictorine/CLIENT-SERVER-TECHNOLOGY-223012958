import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const nav = useNavigate();
  const { token } = useAuth();
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("fan");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (token) {
    nav("/matches", { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role },
          },
        });
        if (error) throw error;
        // If email confirmation is disabled, we get a session immediately.
        if (data.session) {
          nav("/matches");
        } else {
          setMessage("Account created. Check your email to confirm, then log in.");
          setMode("login");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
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
      <div className="card">
        <h1>{mode === "login" ? "Log in" : "Create an account"}</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          {mode === "login"
            ? "Sign in to book tickets or manage gate scanning."
            : "Sign up as a fan to buy tickets, or as gate staff to scan tickets."}
        </p>

        {error && <div className="card error" style={{ padding: 12 }}>{error}</div>}
        {message && <div className="card success" style={{ padding: 12 }}>{message}</div>}

        <form className="form" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <label>
              Full name
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="At least 6 characters" />
          </label>
          {mode === "signup" && (
            <label>
              Role
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="fan">Fan (buy tickets)</option>
                <option value="gate_staff">Gate staff (scan tickets)</option>
              </select>
            </label>
          )}
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </button>
        </form>

        <p style={{ marginTop: 16, fontSize: ".9rem" }}>
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button className="btn btn-ghost btn-sm" onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button className="btn btn-ghost btn-sm" onClick={() => { setMode("login"); setError(""); setMessage(""); }}>
                Log in
              </button>
            </>
          )}
        </p>

        <p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>
          Note: for this demo, role is chosen at sign-up. In production you would restrict role assignment.
        </p>
      </div>
    </div>
  );
}
