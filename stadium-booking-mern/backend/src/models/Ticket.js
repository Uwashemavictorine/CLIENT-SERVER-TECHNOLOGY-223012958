const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },
    seat: { type: mongoose.Schema.Types.ObjectId, ref: "Seat", required: true },
    fan: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    qrCode: { type: String, required: true, unique: true },
    scannedAt: { type: Date },
    scannedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

ticketSchema.index({ match: 1, seat: 1 }, { unique: true });

module.exports = mongoose.model("Ticket", ticketSchema);
