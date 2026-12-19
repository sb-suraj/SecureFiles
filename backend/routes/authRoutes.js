import express from "express";
import rateLimit from "express-rate-limit";

import { register, login, changePassword, logout } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Try again later."
    }
});

const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Try again later."
    }
});

router.post("/register", register);
router.post("/login", loginLimiter, login);

router.get("/me", protect, (req, res) => {
    res.json({
        message: "Authenticated successfully",
        user: req.user
    });
});

router.post("/change-password", protect, passwordLimiter, changePassword);
router.post("/logout", protect, logout);

export default router;