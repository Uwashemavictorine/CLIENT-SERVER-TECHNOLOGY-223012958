import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function MatchesPage() {
  const { token, role } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", matchDate: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [seatForm, setSeatForm] = useState({ section: "", rowNo: "", number: "" });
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
      await api.createMatch(token, { title: form.title, matchDate: form.matchDate });
      setForm({ title: "", matchDate: "" });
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
        section: seatForm.section.toUpperCase(),
        rowNo: parseInt(seatForm.rowNo, 10),
        number: parseInt(seatForm.number, 10),
      });
      setSeatForm({ section: "", rowNo: "", number: "" });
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
          <span className="eyebrow">THE FIXTURES</span>
          <h1>Matches</h1>
          <p className="muted">Pick a match to see details and book a seat.</p>
        </div>
        {!loading && !error && <span className="match-count">{matches.length} {matches.length === 1 ? "match" : "matches"} scheduled</span>}
      </div>

      {role === "gate_staff" && (
        <>
          <div className="card">
            <h2>Create a match</h2>
            <form className="form" onSubmit={onCreate}>
              <div className="form-row">
                <label>
                  Title
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Lions vs Eagles"
                    required
                  />
                </label>
                <label>
                  Match date & time
                  <input
                    type="datetime-local"
                    value={form.matchDate}
                    onChange={(e) => setForm({ ...form, matchDate: e.target.value })}
                    required
                  />
                </label>
                <button className="btn" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Add match"}
                </button>
              </div>
              {formError && <p className="form-error">{formError}</p>}
            </form>
          </div>

          <div className="card">
            <h2>Create a seat</h2>
            <p className="muted" style={{ marginTop: 0 }}>
              Seats are stadium-wide and reused across matches. A seat is identified by section + row + seat number.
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
                    value={seatForm.rowNo}
                    onChange={(e) => setSeatForm({ ...seatForm, rowNo: e.target.value })}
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
        </>
      )}

      {loading && <div className="card"><p className="muted">Loading matches...</p></div>}
      {error && <div className="card error">Error: {error}</div>}

      {!loading && !error && matches.length === 0 && (
        <div className="card empty-state">
          <span className="empty-icon" aria-hidden="true">◷</span>
          <h2>No matches on the board yet</h2>
          <p className="muted" style={{ margin: 0 }}>
            No matches yet. {role === "gate_staff" ? "Create one above." : "Check back later."}
          </p>
        </div>
      )}

      <div className="grid">
        {matches.map((m) => (
          <div className="card match-card" key={m._id}>
            <div className="match-card-top"><span className="eyebrow">MATCHDAY</span><span className="match-ball" aria-hidden="true">✦</span></div>
            <h3>{m.title}</h3>
            <p><span aria-hidden="true">◷</span> {new Date(m.matchDate).toLocaleString()}</p>
            <Link className="btn btn-sm" to={`/matches/${m._id}`}>Explore seats <span aria-hidden="true">→</span></Link>
          </div>
        ))}
      </div>
    </div>
  );
}
