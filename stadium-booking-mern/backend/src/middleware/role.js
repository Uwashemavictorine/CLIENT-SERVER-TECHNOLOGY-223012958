const role = (...allowed) => (req, res, next) => {
  if (!req.user || !allowed.includes(req.user.role)) {
    return res.status(403).json({ error: "Insufficient role" });
  }
  next();
};

module.exports = role;
