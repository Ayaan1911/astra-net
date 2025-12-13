import { Request, Response, NextFunction } from "express";
import morgan from "morgan";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../utils/logger";

// Extend Express Request to include requestId
declare global {
    namespace Express {
        interface Request {
            id?: string;
        }
    }
}

/**
 * Middleware to add unique request ID to each request
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
    req.id = req.headers["x-request-id"] as string || uuidv4();
    res.setHeader("X-Request-Id", req.id);
    next();
}

/**
 * Custom morgan token for request ID
 */
morgan.token("request-id", (req: Request) => req.id || "-");

/**
 * Custom morgan format including request ID
 */
const morganFormat = ":request-id :method :url :status :response-time ms - :res[content-length]";

/**
 * Morgan stream that pipes to winston logger
 */
const morganStream = {
    write: (message: string) => {
        logger.info(message.trim(), { type: "http" });
    },
};

/**
 * Request logging middleware using morgan piped to winston
 */
export const requestLogger = morgan(morganFormat, { stream: morganStream });

/**
 * Combined middleware: requestId + morgan logger
 */
export function setupRequestLogging() {
    return [requestIdMiddleware, requestLogger];
}
