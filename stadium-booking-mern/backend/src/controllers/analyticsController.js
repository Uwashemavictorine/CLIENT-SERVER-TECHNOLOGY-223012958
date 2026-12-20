const Ticket = require("../models/Ticket");
const Seat = require("../models/Seat");

exports.salesPerSection = async (req, res) => {
  const { matchId } = req.query;
  const matchFilter = matchId ? { match: matchId } : {};

  const sections = await Seat.aggregate([
    {
      $lookup: {
        from: "tickets",
        let: { seatId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$seat", "$$seatId"] },
              ...(matchId ? { match: matchId } : {}),
            },
          },
        ],
        as: "tickets",
      },
    },
    {
      $group: {
        _id: "$section",
        ticketsSold: { $sum: { $size: "$tickets" } },
        totalSeats: { $sum: 1 },
      },
    },
    {
      $project: {
        section: "$_id",
        ticketsSold: 1,
        totalSeats: 1,
        seatsAvailable: { $subtract: ["$totalSeats", "$ticketsSold"] },
        _id: 0,
      },
    },
    { $sort: { section: 1 } },
  ]);

  const totals = sections.reduce(
    (acc, r) => {
      acc.sold += r.ticketsSold;
      acc.total += r.totalSeats;
      acc.available += r.seatsAvailable;
      return acc;
    },
    { sold: 0, total: 0, available: 0 }
  );

  res.json({ matchId: matchId || null, sections, totals });
};
