import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function MatchesPage() {
  const { token, profile } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", match_date: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [seatForm, setSeatForm] = useState({ section: "", row: "", number: "" });
  const [seatSaving, setSeatSaving] = useState(false);
  const [seatFormError, setSeatFormError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api.matches(token);
      setMatches(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [token]);

  async function onCreate(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await api.createMatch(token, {
        title: form.title,
        match_date: new Date(form.match_date).toISOString(),
      });
      setForm({ title: "", match_date: "" });
      await load();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function onCreateSeat(e) {
    e.preventDefault();
    setSeatFormError("");
    setSeatSaving(true);
    try {
      await api.createSeat(token, {
        section: seatForm.section,
        row_no: parseInt(seatForm.row, 10),
        number: parseInt(seatForm.number, 10),
      });
      setSeatForm({ section: "", row: "", number: "" });
    } catch (e) {
      setSeatFormError(e.message);
    } finally {
      setSeatSaving(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Matches</h1>
          <p className="muted">Pick a match to see details and book a seat.</p>
        </div>
      </div>

      {profile?.role === "gate_staff" && (
        <div className="card">
          <h2>Create a match</h2>
          <form className="form" onSubmit={onCreate}>
            <div className="form-row">
              <label>
                Title
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Lions vs Eagles" required />
              </label>
              <label>
                Match date & time
                <input type="datetime-local" value={form.match_date} onChange={(e) => setForm({ ...form, match_date: e.target.value })} required />
              </label>
              <button className="btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Add match"}</button>
            </div>
            {formError && <p className="form-error">{formError}</p>}
          </form>
        </div>
      )}

      {profile?.role === "gate_staff" && (
        <div className="card">
          <h2>Create a seat</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            Seats are stadium-wide and reused across matches. A seat is identified by
            section + row + seat number.
          </p>
          <form className="form" onSubmit={onCreateSeat}>
            <div className="form-row">
              <label>
                Section
                <input
                  value={seatForm.section}
                  onChange={(e) => setSeatForm({ ...seatForm, section: e.target.value.toUpperCase() })}
                  placeholder="e.g. A"
                  required
                  maxLength="2"
                />
              </label>
              <label>
                Row
                <input
                  type="number"
                  value={seatForm.row}
                  onChange={(e) => setSeatForm({ ...seatForm, row: e.target.value })}
                  placeholder="1"
                  min="1"
                  required
                />
              </label>
              <label>
                Seat number
                <input
                  type="number"
                  value={seatForm.number}
                  onChange={(e) => setSeatForm({ ...seatForm, number: e.target.value })}
                  placeholder="1"
                  min="1"
                  required
                />
              </label>
              <button className="btn" type="submit" disabled={seatSaving}>
                {seatSaving ? "Creating..." : "Add seat"}
              </button>
            </div>
            {seatFormError && <p className="form-error">{seatFormError}</p>}
          </form>
        </div>
      )}

      {loading && <div className="card"><p className="muted">Loading matches...</p></div>}
      {error && <div className="card error">Error: {error}</div>}

      {!loading && !error && matches.length === 0 && (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>No matches yet. {profile?.role === "gate_staff" ? "Create one above." : "Check back later."}</p>
        </div>
      )}

      <div className="grid">
        {matches.map((m) => (
          <div className="card match-card" key={m.id}>
            <h3>{m.title}</h3>
            <p>{new Date(m.match_date).toLocaleString()}</p>
            <Link className="btn btn-sm" to={`/matches/${m.id}`}>View & book</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
