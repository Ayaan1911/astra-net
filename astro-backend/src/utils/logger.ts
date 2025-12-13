import winston from "winston";
import fs from "fs";
import path from "path";
import { loggingConfig } from "../config/logging";

// Ensure logs directory exists
const logDir = loggingConfig.logDir;
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

// Custom format for development (pretty print)
const devFormat = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.colorize(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
        const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : "";
        return `${timestamp} [${level}]: ${message} ${metaStr}`;
    })
);

// JSON format for production
const prodFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// Choose format based on environment
const logFormat = loggingConfig.prettyPrint ? devFormat : prodFormat;

// Build transports array
const transports: winston.transport[] = [
    // Always log to console
    new winston.transports.Console({
        format: logFormat,
    }),
];

// Add file transports if enabled
if (loggingConfig.logToFile) {
    // All logs (info and above)
    transports.push(
        new winston.transports.File({
            filename: path.join(logDir, "app.log"),
            level: "info",
            format: prodFormat,
            maxsize: 5 * 1024 * 1024, // 5MB
            maxFiles: 5,
        })
    );

    // Error logs only
    transports.push(
        new winston.transports.File({
            filename: path.join(logDir, "error.log"),
            level: "error",
            format: prodFormat,
            maxsize: 5 * 1024 * 1024,
            maxFiles: 5,
        })
    );
}

/**
 * Main Winston logger instance
 */
export const logger = winston.createLogger({
    level: loggingConfig.level,
    defaultMeta: { service: "astra-net" },
    transports,
});

/**
 * Create a child logger with module context
 * @example const authLogger = createChildLogger('auth');
 */
export function createChildLogger(module: string) {
    return logger.child({ module });
}

/**
 * Typed logger interface for convenience
 */
export interface Logger {
    info(message: string, meta?: object): void;
    warn(message: string, meta?: object): void;
    error(message: string, meta?: object): void;
    debug(message: string, meta?: object): void;
}

// Log startup
logger.info("Logger initialized", {
    level: loggingConfig.level,
    logToFile: loggingConfig.logToFile,
    logDir: loggingConfig.logDir
});

/**
 * OPTIONAL: Sentry Integration (uncomment for future use)
 * 
 * import * as Sentry from "@sentry/node";
 * 
 * Sentry.init({
 *   dsn: process.env.SENTRY_DSN,
 *   environment: process.env.NODE_ENV,
 * });
 * 
 * // Add to error logging:
 * export function captureError(err: Error, context?: object) {
 *   Sentry.captureException(err, { extra: context });
 *   logger.error(err.message, { stack: err.stack, ...context });
 * }
 */
