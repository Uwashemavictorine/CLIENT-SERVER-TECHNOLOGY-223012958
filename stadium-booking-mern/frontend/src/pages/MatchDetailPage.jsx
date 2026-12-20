import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function MatchDetailPage() {
  const { id } = useParams();
  const { token, user, role } = useAuth();

  const [match, setMatch] = useState(null);
  const [seats, setSeats] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("");
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState("");
  const [buySuccess, setBuySuccess] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [m, s, t] = await Promise.all([
        api.match(token, id),
        api.seats(token, `?matchId=${id}`),
        api.tickets(token, `?matchId=${id}`),
      ]);
      setMatch(m);
      setSeats(s);
      setMyTickets(Array.isArray(t) ? t : []);
      const sections = [...new Set(s.map((x) => x.section))];
      setActiveSection((prev) => (prev && sections.includes(prev) ? prev : sections[0] || ""));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id, token]);

  const sections = useMemo(() => [...new Set(seats.map((s) => s.section))].sort(), [seats]);
  const sectionSeats = useMemo(() => seats.filter((s) => s.section === activeSection), [seats, activeSection]);
  const rows = useMemo(() => {
    const byRow = new Map();
    for (const s of sectionSeats) {
      if (!byRow.has(s.rowNo)) byRow.set(s.rowNo, []);
      byRow.get(s.rowNo).push(s);
    }
    return [...byRow.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([rowNo, items]) => ({ rowNo, seats: items.sort((a, b) => a.number - b.number) }));
  }, [sectionSeats]);

  const myMatchTicketsCount = role === "fan" ? myTickets.length : 0;

  async function handleBuy() {
    if (!selectedSeat) return;
    setBuying(true);
    setBuyError("");
    setBuySuccess("");
    try {
      const ticket = await api.buyTicket(token, { matchId: id, seatId: selectedSeat._id });
      setBuySuccess(`Ticket purchased! Your QR code is ready.`);
      setSelectedSeat(null);
      await load();
    } catch (e) {
      setBuyError(e.data?.details ? `${e.message} (${e.data.details})` : e.message);
    } finally {
      setBuying(false);
    }
  }

  if (loading) return <div className="container"><div className="card"><p className="muted">Loading match...</p></div></div>;
  if (error) return <div className="container"><div className="card error">Error: {error} <div style={{marginTop:10}}><Link to="/matches">Back to matches</Link></div></div></div>;
  if (!match) return <div className="container"><div className="card error">Match not found.</div></div>;

  return (
    <div className="container">
      <p><Link to="/matches">← Back to matches</Link></p>
      <div className="page-header">
        <div>
          <h1>{match.title}</h1>
          <p className="muted">{new Date(match.matchDate).toLocaleString()}</p>
        </div>
        <div>
          <span className="badge badge-gray">Match #{match._id}</span>
        </div>
      </div>

      {buyError && <div className="card error">{buyError}</div>}
      {buySuccess && <div className="card success">{buySuccess}</div>}

      <div className="split">
        <div className="card">
          <h2>Stadium section map</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            Pick a section, then click an available seat. {role === "fan" ? "You can buy up to 4 tickets per match." : "Fans can buy seats from this map."}
          </p>

          {sections.length === 0 ? (
            <p className="muted">No seats configured yet.</p>
          ) : (
            <>
              <div className="section-tabs">
                {sections.map((sec) => (
                  <button
                    key={sec}
                    className={`section-tab ${activeSection === sec ? "active" : ""}`}
                    onClick={() => setActiveSection(sec)}
                  >
                    Section {sec}
                  </button>
                ))}
              </div>

              <div className="seat-map">
                <div className="screen">FIELD / STAGE</div>
                <div className="seat-grid">
                  {rows.map((row) => (
                    <div className="seat-row" key={row.rowNo}>
                      <div className="row-label">Row {row.rowNo}</div>
                      <div className="seats">
                        {row.seats.map((seat) => {
                          const isSelected = selectedSeat?._id === seat._id;
                          return (
                            <button
                              key={seat._id}
                              className={`seat ${seat.isSold ? "sold" : "available"} ${isSelected ? "selected" : ""}`}
                              disabled={seat.isSold || role !== "fan"}
                              onClick={() => setSelectedSeat(seat)}
                              title={`Section ${seat.section}, Row ${seat.rowNo}, Seat ${seat.number}${seat.isSold ? " (sold)" : ""}`}
                            >
                              {seat.number}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="legend">
                  <span className="legend-item"><span className="swatch available"></span> Available</span>
                  <span className="legend-item"><span className="swatch selected"></span> Selected</span>
                  <span className="legend-item"><span className="swatch sold"></span> Sold</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="card">
          <h2>Your selection</h2>
          {role !== "fan" ? (
            <div className="notice">Log in as a <strong>fan</strong> to buy tickets. Gate staff can manage matches and scan tickets.</div>
          ) : (
            <>
              <p className="muted" style={{ marginTop: 0 }}>
                You have <strong>{myMatchTicketsCount}</strong> / 4 tickets for this match.
              </p>
              <div className="selection-box">
                {selectedSeat ? (
                  <>
                    <div className="kv"><span>Match</span><span>{match.title}</span></div>
                    <div className="kv"><span>Section</span><span>{selectedSeat.section}</span></div>
                    <div className="kv"><span>Row</span><span>{selectedSeat.rowNo}</span></div>
                    <div className="kv"><span>Seat</span><span>{selectedSeat.number}</span></div>
                    <div style={{ marginTop: 14 }}>
                      <button className="btn" onClick={handleBuy} disabled={buying || myMatchTicketsCount >= 4}>
                        {buying ? "Buying..." : "Buy this ticket"}
                      </button>
                    </div>
                    {myMatchTicketsCount >= 4 && <p className="form-error" style={{ marginTop: 10 }}>You reached the 4-ticket limit for this match.</p>}
                  </>
                ) : (
                  <p className="muted" style={{ margin: 0 }}>Select an available seat on the map.</p>
                )}
              </div>
            </>
          )}

          <h2 style={{ marginTop: 20 }}>
            {role === "gate_staff" ? "Tickets for this match" : "My tickets for this match"}
          </h2>
          {myTickets.length === 0 ? (
            <p className="muted">No tickets yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Seat</th>
                    <th>QR</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myTickets.map((t) => (
                    <tr key={t._id}>
                      <td>
                        {t.seat ? `${t.seat.section} / R${t.seat.rowNo} / #${t.seat.number}` : "N/A"}
                      </td>
                      <td style={{ fontFamily: "monospace", fontSize: ".8rem" }}>{t.qrCode?.slice(0, 12)}...</td>
                      <td>
                        {t.scannedAt ? <span className="badge badge-gray">Scanned</span> : <span className="badge badge-green">Valid</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
