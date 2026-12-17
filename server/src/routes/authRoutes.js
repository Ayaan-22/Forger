import express from "express";
import { checkAuth, login, logout, signup, updateProfile } from "../controllers/authControllers.js";
import { protectRoute } from "../middleware/authMiddleware.js";
import { rateLimit } from "express-rate-limit";

const router = express.Router();
const authAttemptLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again later." },
});
const profileUploadLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many profile image uploads. Please try again later." },
});

// Public routes
router.post("/signup", authAttemptLimit, signup);
router.post("/login", authAttemptLimit, login);

// Protected routes
router.post("/logout", logout); // Changed to GET for logout
router.put("/update-profile", protectRoute, profileUploadLimit, updateProfile);
router.get("/check", protectRoute, checkAuth);

export default router;
