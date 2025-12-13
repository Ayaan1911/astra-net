import { Request, Response, NextFunction } from "express";

export function validateThreatInput(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const body = req.body;

    // Check if body exists for POST requests
    if (req.method === "POST" && (!body || typeof body !== "object")) {
        res.status(400).json({
            error: {
                status: 400,
                message: "Request body must be a valid JSON object"
            }
        });
        return;
    }

    // Validate numeric fields if present
    const numericFields = [
        "kpIndex",
        "xrayFlux",
        "windSpeed",
        "fireCount",
        "floodZones",
        "heatAnomalies",
        "debrisCount",
        "conjunctionEvents",
        "satelliteCount"
    ];

    for (const field of numericFields) {
        if (body[field] !== undefined && typeof body[field] !== "number") {
            res.status(400).json({
                error: {
                    status: 400,
                    message: `Field '${field}' must be a number`
                }
            });
            return;
        }
    }

    next();
}

export function validateRequired(fields: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const missing: string[] = [];

        for (const field of fields) {
            if (req.body[field] === undefined) {
                missing.push(field);
            }
        }

        if (missing.length > 0) {
            res.status(400).json({
                error: {
                    status: 400,
                    message: `Missing required fields: ${missing.join(", ")}`
                }
            });
            return;
        }

        next();
    };
}
