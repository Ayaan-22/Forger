import { Server } from "socket.io";
import dotenv from "dotenv";
import http from "http";
import express from "express";
import jwt from "jsonwebtoken";
import { parse as parseCookie } from "cookie";
import User from "../models/User.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

// One user can have multiple active tabs/devices.
const userSocketMap = new Map(); // userId -> Set<socketId>

export function getReceiverRoom(userId) {
  return String(userId);
}

io.use(async (socket, next) => {
  try {
    const token = parseCookie(socket.request.headers.cookie || "").jwt;
    if (!token) return next(new Error("Unauthorized"));

    const { userId } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(userId).select("_id");
    if (!user) return next(new Error("Unauthorized"));

    socket.userId = String(user._id);
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

const emitOnlineUsers = () => io.emit("getOnlineUsers", [...userSocketMap.keys()]);

io.on("connection", (socket) => {
  const userId = socket.userId;
  const sockets = userSocketMap.get(userId) || new Set();
  sockets.add(socket.id);
  userSocketMap.set(userId, sockets);
  socket.join(userId);
  emitOnlineUsers();

  socket.on("disconnect", () => {
    const activeSockets = userSocketMap.get(userId);
    activeSockets?.delete(socket.id);
    if (activeSockets?.size === 0) userSocketMap.delete(userId);
    emitOnlineUsers();
  });
});

// Handle Socket.IO errors
io.on("error", (error) => {
  console.error("Socket.IO error:", error);
});

export { app, server, io };
