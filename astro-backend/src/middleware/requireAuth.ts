import { Request, Response, NextFunction } from "express";

/**
 * Middleware to protect routes - requires valid session
 * Returns 401 Unauthorized if no session exists
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    if (!req.session || !req.session.user) {
        res.status(401).json({
            error: "Unauthorized",
            message: "Please login to access this resource"
        });
        return;
    }
    next();
}
