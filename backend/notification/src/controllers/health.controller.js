export const health = (req, res) => {
  res.status(200).json({ status: "ok" });
};

export const readiness = (req, res) => {
  res.status(200).json({ status: "ready" });
};
