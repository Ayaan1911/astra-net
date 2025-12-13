import { Request, Response } from "express";
import { AuthService } from "./auth.service";

/**
 * POST /api/v1/auth/request-otp
 * Request OTP for email verification
 */
export const requestOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: "Invalid email format" });
      return;
    }

    const result = await AuthService.requestOtp(email.toLowerCase().trim());
    res.json(result);
  } catch (err: any) {
    console.error("Request OTP error:", err);
    res.status(500).json({ error: err.message || "Failed to send OTP" });
  }
};

/**
 * POST /api/v1/auth/verify-otp
 * Verify OTP and create session
 */
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ error: "Email and OTP are required" });
      return;
    }

    const user = await AuthService.verifyOtp(email.toLowerCase().trim(), otp);

    // Create session
    req.session.user = {
      id: user.id,
      email: user.email,
      verified: user.verified,
    };

    // Save session explicitly
    req.session.save((err) => {
      if (err) {
        console.error("Session save error:", err);
        res.status(500).json({ error: "Failed to create session" });
        return;
      }
      res.json({ message: "Verification successful" });
    });
  } catch (err: any) {
    console.error("Verify OTP error:", err);
    res.status(400).json({ error: err.message || "Verification failed" });
  }
};

/**
 * GET /api/v1/auth/me
 * Get current session user
 */
export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.session.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    res.json({ user: req.session.user });
  } catch (err: any) {
    console.error("Get me error:", err);
    res.status(500).json({ error: "Failed to get user info" });
  }
};

/**
 * POST /api/v1/auth/logout
 * Destroy session
 */
export const logout = async (req: Request, res: Response) => {
  try {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        res.status(500).json({ error: "Failed to logout" });
        return;
      }
      res.clearCookie("astra.sid");
      res.json({ message: "Logged out successfully" });
    });
  } catch (err: any) {
    console.error("Logout error:", err);
    res.status(500).json({ error: "Failed to logout" });
  }
};
