import { db } from "../database";
import { sendOTP } from "./email";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("auth");

// In-memory OTP storage for demo mode
const demoOtpStore: Map<string, { otp: string; expiresAt: Date; verified: boolean }> = new Map();

// Check if demo/mock mode is enabled
function isDemoMode(): boolean {
  return process.env.MOCK_DB === "true" || process.env.DEMO_MODE === "true";
}

export class AuthService {
  /**
   * Request OTP - Create or fetch user, generate OTP, send email
   */
  static async requestOtp(email: string) {
    logger.info("Requesting OTP", { email, demoMode: isDemoMode() });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Demo mode: use in-memory storage
    if (isDemoMode()) {
      demoOtpStore.set(email, { otp, expiresAt, verified: false });

      // Log OTP to console for demo (instead of email)
      logger.info("🔐 DEMO MODE - OTP Generated", { email, otp });
      console.log("\n" + "=".repeat(50));
      console.log("🔐 DEMO MODE - OTP for", email);
      console.log("   OTP Code:", otp);
      console.log("   Expires:", expiresAt.toISOString());
      console.log("=".repeat(50) + "\n");

      return { message: "OTP sent (demo mode - check console)", otp: otp };
    }

    // Production mode: use database
    try {
      // Check if user exists
      const existingUser = await db.query(
        `SELECT id FROM users WHERE email = $1`,
        [email]
      );

      if (existingUser.rowCount && existingUser.rowCount > 0) {
        // Update existing user with new OTP
        await db.query(
          `UPDATE users SET otp_code = $1, otp_expires = $2 WHERE email = $3`,
          [otp, expiresAt, email]
        );
        logger.debug("Updated OTP for existing user", { email });
      } else {
        // Create new user with OTP
        await db.query(
          `INSERT INTO users (email, otp_code, otp_expires, is_verified, created_at)
           VALUES ($1, $2, $3, false, NOW())`,
          [email, otp, expiresAt]
        );
        logger.debug("Created new user with OTP", { email });
      }

      // Try to send OTP via email
      try {
        await sendOTP(email, otp);
        logger.info("OTP sent successfully via email", { email });
        return { message: "OTP sent to email" };
      } catch (emailErr) {
        // Email failed but OTP is stored - log it for manual verification
        logger.warn("Email sending failed, OTP stored in DB", { email, error: String(emailErr) });
        console.log("\n⚠️  Email failed - OTP for", email, "is:", otp, "\n");
        return { message: "OTP generated (email delivery failed - check server logs)", otp: otp };
      }
    } catch (err) {
      logger.error("Failed to request OTP", { email, error: String(err) });
      throw err;
    }
  }

  /**
   * Verify OTP - Check OTP validity and return user data for session
   */
  static async verifyOtp(email: string, otp: string) {
    logger.info("Verifying OTP", { email, demoMode: isDemoMode() });

    // Demo mode: use in-memory storage
    if (isDemoMode()) {
      const stored = demoOtpStore.get(email);

      if (!stored) {
        logger.warn("User not found in demo store", { email });
        throw new Error("User not found - request OTP first");
      }

      if (stored.otp !== otp) {
        logger.warn("Invalid OTP attempt (demo)", { email });
        throw new Error("Invalid OTP");
      }

      if (new Date() > stored.expiresAt) {
        logger.warn("Expired OTP attempt (demo)", { email });
        throw new Error("OTP has expired");
      }

      // Mark as verified
      stored.verified = true;
      demoOtpStore.set(email, stored);

      logger.info("OTP verified successfully (demo)", { email });
      console.log("✅ OTP verified for", email);

      return {
        id: Date.now(), // Mock ID
        email: email,
        verified: true,
      };
    }

    // Production mode: use database
    try {
      const result = await db.query(
        `SELECT id, email, otp_code, otp_expires, is_verified 
         FROM users 
         WHERE email = $1`,
        [email]
      );

      if (!result.rowCount || result.rowCount === 0) {
        logger.warn("User not found for OTP verification", { email });
        throw new Error("User not found");
      }

      const user = result.rows[0];

      // Check OTP validity
      if (user.otp_code !== otp) {
        logger.warn("Invalid OTP attempt", { email });
        throw new Error("Invalid OTP");
      }

      // Check OTP expiry
      if (new Date() > new Date(user.otp_expires)) {
        logger.warn("Expired OTP attempt", { email });
        throw new Error("OTP has expired");
      }

      // Mark user as verified and clear OTP
      await db.query(
        `UPDATE users SET is_verified = true, otp_code = NULL, otp_expires = NULL WHERE email = $1`,
        [email]
      );

      logger.info("OTP verified successfully", { email, userId: user.id });

      // Return user data for session creation
      return {
        id: user.id,
        email: user.email,
        verified: true,
      };
    } catch (err) {
      logger.error("OTP verification failed", { email, error: String(err) });
      throw err;
    }
  }

  /**
   * Get user by ID (for session refresh if needed)
   */
  static async getUserById(id: number) {
    const result = await db.query(
      `SELECT id, email, is_verified FROM users WHERE id = $1`,
      [id]
    );

    if (!result.rowCount || result.rowCount === 0) {
      return null;
    }

    const user = result.rows[0];
    return {
      id: user.id,
      email: user.email,
      verified: user.is_verified,
    };
  }
}
