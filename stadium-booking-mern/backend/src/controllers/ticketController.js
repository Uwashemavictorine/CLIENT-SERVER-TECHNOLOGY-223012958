const Ticket = require("../models/Ticket");
const Seat = require("../models/Seat");
const Match = require("../models/Match");
const { generateQR } = require("../utils/generateQR");

exports.list = async (req, res) => {
  const { matchId } = req.query;
  let filter = {};
  if (req.user.role === "fan") {
    filter.fan = req.user.id;
  }
  if (matchId) filter.match = matchId;
  const tickets = await Ticket.find(filter)
    .populate("match")
    .populate("seat")
    .populate("fan", "email fullName")
    .sort({ createdAt: -1 });
  res.json(tickets);
};

exports.get = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate("match")
    .populate("seat")
    .populate("fan", "email fullName");
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });
  if (req.user.role !== "gate_staff" && ticket.fan._id.toString() !== req.user.id) {
    return res.status(403).json({ error: "Not allowed" });
  }
  res.json(ticket);
};

exports.create = async (req, res) => {
  if (req.user.role !== "fan") {
    return res.status(403).json({ error: "Only fans can buy tickets" });
  }
  const { matchId, seatId } = req.body;
  if (!matchId || !seatId) {
    return res.status(400).json({ error: "matchId and seatId are required" });
  }

  const match = await Match.findById(matchId);
  if (!match) return res.status(404).json({ error: "Match not found" });
  const seat = await Seat.findById(seatId);
  if (!seat) return res.status(404).json({ error: "Seat not found" });

  const count = await Ticket.countDocuments({ match: matchId, fan: req.user.id });
  if (count >= 4) {
    return res.status(400).json({ error: "Purchase limit reached: max 4 tickets per match" });
  }

  const existing = await Ticket.findOne({ match: matchId, seat: seatId });
  if (existing) {
    return res.status(400).json({ error: "This seat is already sold for this match" });
  }

  const qrPayload = { matchId, seatId, fanId: req.user.id, match: match.title, seat: { section: seat.section, rowNo: seat.rowNo, number: seat.number } };
  const qrCode = await generateQR(qrPayload);

  const ticket = await Ticket.create({
    match: matchId,
    seat: seatId,
    fan: req.user.id,
    qrCode,
  });

  const populated = await Ticket.findById(ticket._id)
    .populate("match")
    .populate("seat")
    .populate("fan", "email fullName");

  res.status(201).json(populated);
};

exports.scan = async (req, res) => {
  if (req.user.role !== "gate_staff") {
    return res.status(403).json({ error: "Gate staff role required" });
  }
  const { qrCode } = req.body;
  if (!qrCode) return res.status(400).json({ error: "qrCode is required" });

  let payload;
  try {
    payload = JSON.parse(Buffer.from(qrCode.split(",")[1], "base64").toString());
  } catch {
    try {
      payload = JSON.parse(qrCode);
    } catch {
      return res.status(404).json({ error: "Ticket not found for this QR code" });
    }
  }

  const ticket = await Ticket.findOne({ match: payload.matchId, seat: payload.seatId, fan: payload.fanId })
    .populate("match")
    .populate("seat")
    .populate("fan", "email fullName");

  if (!ticket) return res.status(404).json({ error: "Ticket not found for this QR code" });
  if (ticket.scannedAt) {
    return res.status(400).json({
      error: "Ticket already scanned",
      details: { ticketId: ticket._id, scannedAt: ticket.scannedAt },
    });
  }

  ticket.scannedAt = new Date();
  ticket.scannedBy = req.user.id;
  await ticket.save();

  res.json({
    ok: true,
    message: "Ticket valid. Entry allowed.",
    ticketId: ticket._id,
    scannedAt: ticket.scannedAt,
    matchTitle: ticket.match.title,
    seat: ticket.seat,
    scannedBy: req.user.id,
  });
};
