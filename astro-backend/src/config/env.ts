import dotenv from "dotenv";

// Load .env file
dotenv.config();

/**
 * Environment configuration with validation
 */
export const env = {
    // Server
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: parseInt(process.env.PORT || "4000", 10),

    // Database
    DATABASE_URL: process.env.DATABASE_URL || "postgresql://localhost:5432/astra",

    // Session
    SESSION_SECRET: process.env.SESSION_SECRET || "astra-net-secret-change-in-production",

    // CORS
    CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:3000",

    // Email (for OTP)
    EMAIL_USER: process.env.EMAIL_USER || "",
    EMAIL_PASS: process.env.EMAIL_PASS || "",

    // Helpers
    isDevelopment: process.env.NODE_ENV !== "production",
    isProduction: process.env.NODE_ENV === "production",
};

/**
 * Validate required environment variables
 */
export function validateEnv(): void {
    const required = ["DATABASE_URL"];
    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        console.warn(`⚠️ Missing environment variables: ${missing.join(", ")}`);
    }
}
