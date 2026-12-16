import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function MyTicketsPage() {
  const { token } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await api.tickets(token);
        setTickets(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>My tickets</h1>
          <p className="muted">Your purchased tickets. Show the QR code at the gate.</p>
        </div>
        <Link className="btn" to="/matches">Browse matches</Link>
      </div>

      {loading && <div className="card"><p className="muted">Loading tickets...</p></div>}
      {error && <div className="card error">Error: {error}</div>}

      {!loading && !error && tickets.length === 0 && (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>You have no tickets yet. <Link to="/matches">Book a match</Link>.</p>
        </div>
      )}

      <div className="grid">
        {tickets.map((t) => (
          <div className="card" key={t.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
              <h3 style={{ margin: 0 }}>{t.match_title}</h3>
              {t.scanned_at ? <span className="badge badge-gray">Scanned</span> : <span className="badge badge-green">Valid</span>}
            </div>
            <p className="muted" style={{ margin: "8px 0" }}>{new Date(t.match_date).toLocaleString()}</p>
            <div className="kv"><span>Section</span><span>{t.section}</span></div>
            <div className="kv"><span>Row / Seat</span><span>Row {t.row_no}, Seat {t.number}</span></div>
            <div className="kv"><span>Ticket ID</span><span>#{t.id}</span></div>
            <div style={{ marginTop: 12, padding: 12, background: "#f9fafb", border: "1px dashed #d1d5db", borderRadius: 8 }}>
              <div style={{ fontSize: ".75rem", color: "#6b7280", marginBottom: 4 }}>QR CODE (show at gate)</div>
              <div style={{ fontFamily: "monospace", fontSize: ".95rem", wordBreak: "break-all", fontWeight: 600 }}>{t.qr_code}</div>
            </div>
            {t.scanned_at && (
              <p className="muted" style={{ fontSize: ".8rem", marginBottom: 0, marginTop: 10 }}>
                Scanned at: {new Date(t.scanned_at).toLocaleString()}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
