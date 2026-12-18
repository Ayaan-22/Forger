import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import { connectDB } from "./lib/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { app, server } from "./lib/socket.js"; // Import the socket server
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

dotenv.config();
const port = process.env.PORT || 5001;
app.set("trust proxy", 1);
app.use(helmet());

// Middleware
app.use(express.json({ limit: "10mb" })); // Increase JSON payload limit to 10MB
app.use(cookieParser()); // To parse cookies from the request headers

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || allowedOrigins.includes(origin.replace(/\/$/, "")));
  },
  credentials: true,
}));

// Keep cross-origin browser writes limited to the configured frontend origins.
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (origin && !allowedOrigins.includes(origin.replace(/\/$/, ""))) {
    return res.status(403).json({ message: "Origin is not allowed" });
  }
  next();
});

app.use("/api/messages/send", rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
}));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.get("/api/live", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/api/health", (_req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? "ok" : "unavailable",
    database: databaseReady ? "connected" : "disconnected",
  });
});

// Catch-all route for invalid endpoints
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start the server only if the database connection is successful
(async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");

    server.listen(port, "0.0.0.0", () => {
      console.log("Server is running on PORT:", port);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1); // Exit the process with failure
  }
})();

// Graceful shutdown
let isShuttingDown = false;
const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received; shutting down server...`);

  try {
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.closeIdleConnections?.();
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await mongoose.connection.close();
    console.log("Server shutdown complete");
    process.exit(0);
  } catch (error) {
    console.error("Graceful shutdown failed:", error);
    process.exit(1);
  }
};

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
