import { Router } from "express";
import rateLimit from "express-rate-limit";

import { login, getCurrentUser } from "../controllers/auth.controller";

import { authenticate } from "../middleware/auth.middleware";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

router.post("/login", loginLimiter, login);

router.get("/me", authenticate, getCurrentUser);

export default router;
