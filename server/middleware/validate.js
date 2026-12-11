import { validationResult } from "express-validator";

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: "Validation failed", details: errors.array() });
  }
  next();
};

export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: "Validation failed", details: err.errors });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid ID format" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "Duplicate entry", field: Object.keys(err.keyValue)[0] });
  }
  res.status(500).json({ error: "Internal server error", details: process.env.NODE_ENV === "development" ? err.message : undefined });
};

export const notFound = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};
