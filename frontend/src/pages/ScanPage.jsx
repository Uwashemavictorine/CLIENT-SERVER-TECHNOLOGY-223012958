import React, { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function ScanPage() {
  const { token } = useAuth();
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleScan(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await api.scanTicket(token, { qr_code: qrCode.trim() });
      setResult({ ok: true, ...data });
      setQrCode("");
    } catch (err) {
      // show server-provided details (e.g. already scanned)
      const details = err.data?.details;
      setError(details ? `${err.message}${details.scanned_at ? ` (scanned at ${new Date(details.scanned_at).toLocaleString()})` : ""}` : err.message);
      if (err.data?.details?.ticket_id) {
        setResult({ ok: false, ...err.data });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="page-header">
        <div>
          <h1>Gate scan</h1>
          <p className="muted">Scan or paste a ticket QR code to validate entry.</p>
        </div>
      </div>

      <div className="card">
        <form className="form" onSubmit={handleScan} style={{ maxWidth: "100%" }}>
          <label>
            QR code
            <input
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
              placeholder="Paste the ticket QR code here"
              required
              autoFocus
            />
          </label>
          <div>
            <button className="btn" type="submit" disabled={loading || !qrCode.trim()}>
              {loading ? "Checking..." : "Validate ticket"}
            </button>
          </div>
        </form>
      </div>

      {error && <div className="card error"><strong>Entry denied:</strong> {error}</div>}

      {result && result.ok && (
        <div className="card success">
          <h2 style={{ marginTop: 0 }}>✅ Entry allowed</h2>
          <div className="kv"><span>Message</span><span>{result.message}</span></div>
          <div className="kv"><span>Ticket ID</span><span>#{result.ticket_id}</span></div>
          <div className="kv"><span>Match</span><span>{result.match_title}</span></div>
          <div className="kv"><span>Seat</span><span>Section {result.seat.section}, Row {result.seat.row_no}, Seat {result.seat.number}</span></div>
          <div className="kv"><span>Scanned at</span><span>{new Date(result.scanned_at).toLocaleString()}</span></div>
        </div>
      )}

      <div className="card">
        <h2>How it works</h2>
        <ul style={{ margin: 0, paddingLeft: 18, color: "#4b5563" }}>
          <li>Fan shows their ticket QR code (from “My Tickets”).</li>
          <li>Gate staff pastes/scans the code and clicks <strong>Validate ticket</strong>.</li>
          <li>The server marks the ticket as scanned. A QR code can only be scanned once.</li>
        </ul>
      </div>
    </div>
  );
}
