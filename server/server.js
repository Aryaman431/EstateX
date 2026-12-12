import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import apiRoutes from "./routes/api.js";
import { errorHandler, notFound } from "./middleware/validate.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const envOrigins = [process.env.CLIENT_URL, process.env.ALLOWED_ORIGINS]
  .filter(Boolean)
  .join(",")
  .split(",")
  .map(origin => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([
  "https://xestate.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
  ...envOrigins
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }
    if (allowedOrigins.has(origin.replace(/\/+$/, ""))) {
      callback(null, true);
      return;
    }
    try {
      if (new URL(origin).hostname.endsWith(".vercel.app")) {
        callback(null, true);
        return;
      }
    } catch {
      // malformed origin — fall through to denial
    }
    callback(null, false);
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      console.warn("⚠️  MONGO_URI not set. Running with in-memory fallback data.");
      return false;
    }
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected");
    return true;
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    console.warn("⚠️  Running with in-memory fallback data.");
    return false;
  }
};

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer();

export default app;
