import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";
import { loggingConfig } from "../config/logging";

export interface HttpError extends Error {
    status?: number;
    statusCode?: number;
}

/**
 * Global error handler middleware
 * Must be mounted LAST in the middleware chain
 */
export function errorHandler(
    err: HttpError,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    const statusCode = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    const requestId = req.id || "unknown";

    // Log the error with full context
    logger.error("Request error", {
        requestId,
        method: req.method,
        path: req.path,
        statusCode,
        message,
        stack: err.stack,
        body: req.method !== "GET" ? req.body : undefined,
        query: req.query,
        ip: req.ip,
    });

    // Build response
    const response: Record<string, any> = {
        error: message,
        status: statusCode,
        requestId,
    };

    // Include stack trace in development only
    if (loggingConfig.includeStackTrace && err.stack) {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);

    /**
     * OPTIONAL: Send to Sentry (uncomment for future use)
     * 
     * import * as Sentry from "@sentry/node";
     * Sentry.captureException(err, {
     *   extra: { requestId, method: req.method, path: req.path }
     * });
     */
}

/**
 * Async error wrapper for route handlers
 * Catches async errors and passes them to errorHandler
 */
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
