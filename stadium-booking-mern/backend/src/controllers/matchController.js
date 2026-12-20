const Match = require("../models/Match");

exports.list = async (req, res) => {
  const matches = await Match.find().sort({ matchDate: 1 });
  res.json(matches);
};

exports.get = async (req, res) => {
  const match = await Match.findById(req.params.id);
  if (!match) return res.status(404).json({ error: "Match not found" });
  res.json(match);
};

exports.create = async (req, res) => {
  const { title, matchDate } = req.body;
  if (!title || !matchDate) {
    return res.status(400).json({ error: "title and matchDate are required" });
  }
  const match = await Match.create({ title, matchDate });
  res.status(201).json(match);
};

exports.update = async (req, res) => {
  const match = await Match.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!match) return res.status(404).json({ error: "Match not found" });
  res.json(match);
};

exports.remove = async (req, res) => {
  const match = await Match.findByIdAndDelete(req.params.id);
  if (!match) return res.status(404).json({ error: "Match not found" });
  res.status(204).end();
};
