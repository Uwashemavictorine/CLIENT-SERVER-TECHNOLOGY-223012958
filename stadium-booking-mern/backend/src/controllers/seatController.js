const Seat = require("../models/Seat");
const Ticket = require("../models/Ticket");

exports.list = async (req, res) => {
  const { section, matchId } = req.query;
  const filter = section ? { section } : {};
  const seats = await Seat.find(filter).sort({ section: 1, rowNo: 1, number: 1 });

  let soldSeats = new Set();
  if (matchId) {
    const tickets = await Ticket.find({ match: matchId }).select("seat");
    tickets.forEach((t) => soldSeats.add(t.seat.toString()));
  }

  const result = seats.map((s) => ({
    _id: s._id,
    section: s.section,
    rowNo: s.rowNo,
    number: s.number,
    isSold: soldSeats.has(s._id.toString()),
  }));

  res.json(result);
};

exports.get = async (req, res) => {
  const seat = await Seat.findById(req.params.id);
  if (!seat) return res.status(404).json({ error: "Seat not found" });
  res.json(seat);
};

exports.create = async (req, res) => {
  const { section, rowNo, number } = req.body;
  if (!section || !rowNo || !number) {
    return res.status(400).json({ error: "section, rowNo and number are required" });
  }
  try {
    const seat = await Seat.create({ section: section.toUpperCase(), rowNo, number });
    res.status(201).json(seat);
  } catch (err) {
    res.status(400).json({ error: "Seat already exists" });
  }
};

exports.remove = async (req, res) => {
  const seat = await Seat.findByIdAndDelete(req.params.id);
  if (!seat) return res.status(404).json({ error: "Seat not found" });
  res.status(204).end();
};
