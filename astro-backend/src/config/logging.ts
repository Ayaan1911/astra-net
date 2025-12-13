import { env } from "./env";

/**
 * Logging configuration controlled by environment variables
 */
export const loggingConfig = {
    // Log level: 'error' | 'warn' | 'info' | 'debug'
    level: process.env.LOG_LEVEL || "info",

    // Enable file logging
    logToFile: process.env.LOG_TO_FILE === "true" || env.isProduction,

    // Enable log rotation (requires winston-daily-rotate-file)
    logRotate: process.env.LOG_ROTATE === "true",

    // Log directory
    logDir: process.env.LOG_DIR || "logs",

    // Include stack traces in responses (dev only)
    includeStackTrace: env.isDevelopment,

    // Pretty print logs in development
    prettyPrint: env.isDevelopment,
};

/**
 * README for logging configuration:
 * 
 * Environment Variables:
 * - LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug' (default: 'info')
 * - LOG_TO_FILE: 'true' | 'false' (default: true in production)
 * - LOG_ROTATE: 'true' | 'false' (enables winston-daily-rotate-file if installed)
 * - LOG_DIR: path to logs directory (default: 'logs')
 * 
 * Log Files:
 * - logs/app.log: All info level and above
 * - logs/error.log: Error level only
 * 
 * To inspect logs:
 * - Development: Colored console output
 * - Production: JSON format, tail logs/app.log
 */
