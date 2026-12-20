const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema(
  {
    section: { type: String, required: true, uppercase: true },
    rowNo: { type: Number, required: true, min: 1 },
    number: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

seatSchema.index({ section: 1, rowNo: 1, number: 1 }, { unique: true });

module.exports = mongoose.model("Seat", seatSchema);
