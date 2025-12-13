import { Router } from "express";
import { requestOtp, verifyOtp, getMe, logout } from "./auth.controller";

const router = Router();

// POST /api/v1/auth/request-otp
// Request OTP for email verification
router.post("/request-otp", requestOtp);

// POST /api/v1/auth/verify-otp
// Verify OTP and create session
router.post("/verify-otp", verifyOtp);

// GET /api/v1/auth/me
// Get current session user
router.get("/me", getMe);

// POST /api/v1/auth/logout
// Destroy session
router.post("/logout", logout);

export default router;
