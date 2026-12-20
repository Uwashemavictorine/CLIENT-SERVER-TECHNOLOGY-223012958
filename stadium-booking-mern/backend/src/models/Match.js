const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    matchDate: { type: Date, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);
