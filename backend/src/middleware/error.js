export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({
    message:
      status >= 500 && process.env.NODE_ENV === "production"
        ? "Server error"
        : err.message || "Server error"
  });
}
