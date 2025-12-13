/**
 * Alerts Routes - Unified Threat Score Endpoint
 * GET /api/alerts/unified - Combined threat score from all sources
 */

import { Router, Request, Response } from "express";
import { NoaaApiService } from "../services/noaaApi.service";
import { NasaApiService } from "../services/nasaApi.service";
import { CelestrakApiService } from "../services/celestrakApi.service";
import { FirmsApiService } from "../services/firmsApi.service";
import { createChildLogger } from "../utils/logger";

const router = Router();
const logger = createChildLogger("alerts-routes");

// UTS Weights as per specification
const WEIGHTS = {
    solar: 0.5,
    earth: 0.3,
    orbit: 0.2,
};

// Demo response for fallback
const DEMO_UNIFIED = {
    uts: 72,
    breakdown: {
        solar: 80,
        earth: 60,
        orbit: 55,
    },
    riskLevel: "High",
    timestamp: Date.now(),
    demo: true,
};

/**
 * Calculate risk level from UTS score
 */
function getRiskLevel(uts: number): string {
    if (uts < 30) return "Low";
    if (uts < 60) return "Moderate";
    if (uts < 80) return "High";
    return "Severe";
}

/**
 * GET /api/alerts/unified
 * Returns the Unified Threat Score (UTS) combining all data sources
 * UTS = 0.5 * solarScore + 0.3 * earthScore + 0.2 * orbitScore
 * Supports ?demo=true for fallback
 */
router.get("/unified", async (req: Request, res: Response) => {
    const isDemo = req.query.demo === "true";

    if (isDemo) {
        logger.info("Unified alerts: using demo data");
        return res.json(DEMO_UNIFIED);
    }

    try {
        // Fetch all data sources in parallel
        const [solarData, firmsData, orbitalData] = await Promise.all([
            // Solar score calculation
            (async () => {
                try {
                    const noaa = await NoaaApiService.getSolarSummary();
                    const kpScore = Math.min(noaa.kp.kpIndex * 10, 40);
                    const xrayScore = Math.min(noaa.xray.flux * 5000, 30);
                    const windScore = Math.min((noaa.wind.speed / 800) * 30, 30);
                    return Math.round(kpScore + xrayScore + windScore);
                } catch {
                    return 50; // Default moderate
                }
            })(),

            // Earth score calculation
            (async () => {
                try {
                    const firms = await FirmsApiService.getFireSummary();
                    const fireScore = Math.min(firms.summary.totalFires * 0.5, 40);
                    const confidenceScore = Math.min(firms.summary.highConfidence * 2, 30);
                    const intensityScore = Math.min(firms.summary.avgBrightness / 10, 30);
                    return Math.round(fireScore + confidenceScore + intensityScore);
                } catch {
                    return 40; // Default moderate
                }
            })(),

            // Orbit score calculation
            (async () => {
                try {
                    const orbital = await CelestrakApiService.getOrbitalSummary();
                    const debrisScore = Math.min(orbital.counts.debris / 10, 50);
                    const satScore = Math.min(orbital.counts.satellites / 100, 30);
                    const congestionScore = Math.min(orbital.counts.total / 200, 20);
                    return Math.round(debrisScore + satScore + congestionScore);
                } catch {
                    return 35; // Default moderate
                }
            })(),
        ]);

        // Calculate UTS using weights
        const uts = Math.round(
            WEIGHTS.solar * solarData +
            WEIGHTS.earth * firmsData +
            WEIGHTS.orbit * orbitalData
        );

        // Clamp to 0-100
        const clampedUts = Math.max(0, Math.min(100, uts));

        const response = {
            uts: clampedUts,
            breakdown: {
                solar: solarData,
                earth: firmsData,
                orbit: orbitalData,
            },
            weights: WEIGHTS,
            riskLevel: getRiskLevel(clampedUts),
            timestamp: Date.now(),
        };

        logger.info("UTS calculated", { uts: clampedUts, breakdown: response.breakdown });
        res.json(response);
    } catch (error) {
        logger.error("Unified alerts failed, returning demo", { error: String(error) });
        res.json({ ...DEMO_UNIFIED, error: "Live API unavailable" });
    }
});

/**
 * GET /api/alerts/history
 * Returns recent UTS history for trending
 */
const utsHistory: { uts: number; timestamp: number }[] = [];

router.get("/history", async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 24;
    res.json({
        history: utsHistory.slice(-limit),
        count: utsHistory.length,
    });
});

/**
 * GET /api/alerts/status
 * Returns current alert status and thresholds
 */
router.get("/status", async (req: Request, res: Response) => {
    res.json({
        thresholds: {
            low: { min: 0, max: 29, color: "green" },
            moderate: { min: 30, max: 59, color: "yellow" },
            high: { min: 60, max: 79, color: "orange" },
            severe: { min: 80, max: 100, color: "red" },
        },
        weights: WEIGHTS,
        sources: {
            solar: ["NOAA SWPC", "NASA DONKI"],
            earth: ["NASA FIRMS"],
            orbit: ["CelesTrak"],
        },
        lastUpdate: Date.now(),
    });
});

export default router;
