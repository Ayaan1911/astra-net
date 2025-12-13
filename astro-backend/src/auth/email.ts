import nodemailer from "nodemailer";
import { env } from "../config";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("email");

/**
 * Email transporter using Gmail SMTP
 */
export const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
});

/**
 * Send OTP via email
 */
export async function sendOTP(email: string, otp: string) {
  logger.info("Sending OTP email", { to: email });

  try {
    await mailer.sendMail({
      from: env.EMAIL_USER,
      to: email,
      subject: "Your OTP for Astra-Net Verification",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #1e40af;">🚀 Astra-Net Verification</h2>
          <p>Your one-time password is:</p>
          <h1 style="background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; letter-spacing: 5px;">
            ${otp}
          </h1>
          <p style="color: #6b7280;">This code expires in 10 minutes.</p>
        </div>
      `,
    });

    logger.info("OTP email sent successfully", { to: email });
  } catch (err) {
    logger.error("Failed to send OTP email", { to: email, error: String(err) });
    throw err;
  }
}
