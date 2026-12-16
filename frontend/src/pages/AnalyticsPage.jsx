import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [matches, setMatches] = useState([]);
  const [matchId, setMatchId] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMatches() {
      try {
        const m = await api.matches(token);
        setMatches(m);
      } catch {
        // ignore, analytics can still load overall
      }
    }
    loadMatches();
  }, [token]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.salesPerSection(token, matchId || null);
      setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [token, matchId]);

  const totals = (data?.sections || []).reduce(
    (acc, r) => {
      acc.sold += r.tickets_sold;
      acc.total += r.total_seats;
      acc.available += r.seats_available;
      return acc;
    },
    { sold: 0, total: 0, available: 0 }
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p className="muted">Sales per section (tickets sold, total seats, available).</p>
        </div>
      </div>

      <div className="card">
        <div className="form-row">
          <label style={{ maxWidth: 360 }}>
            Filter by match
            <select value={matchId} onChange={(e) => setMatchId(e.target.value)}>
              <option value="">All matches (overall)</option>
              {matches.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.id} — {m.title}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>Refresh</button>
        </div>
      </div>

      {loading && <div className="card"><p className="muted">Loading analytics...</p></div>}
      {error && <div className="card error">Error: {error}</div>}

      {!loading && !error && data && (
        <>
          <div className="stats">
            <div className="stat">
              <div className="value">{totals.sold}</div>
              <div className="label">Tickets sold</div>
            </div>
            <div className="stat">
              <div className="value">{totals.total}</div>
              <div className="label">Total seats (capacity)</div>
            </div>
            <div className="stat">
              <div className="value">{totals.available}</div>
              <div className="label">Seats available</div>
            </div>
          </div>

          <div className="card">
            <h2>Sales per section</h2>
            {data.sections.length === 0 ? (
              <p className="muted">No sections found.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Section</th>
                      <th>Tickets sold</th>
                      <th>Total seats</th>
                      <th>Seats available</th>
                      <th>Sold %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sections.map((r) => {
                      const pct = r.total_seats ? Math.round((r.tickets_sold / r.total_seats) * 100) : 0;
                      return (
                        <tr key={r.section}>
                          <td><strong>{r.section}</strong></td>
                          <td>{r.tickets_sold}</td>
                          <td>{r.total_seats}</td>
                          <td>{r.seats_available}</td>
                          <td>{pct}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="muted" style={{ marginBottom: 0, marginTop: 12, fontSize: ".85rem" }}>
              Endpoint: <code>GET /api/analytics/sales-per-section/{matchId ? `?match_id=${matchId}` : ""}</code>
            </p>
          </div>
        </>
      )}
    </div>
  );
}
