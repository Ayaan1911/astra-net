/**
 * UTS Test Routes
 * Dev-only endpoints for testing the UTS scoring engine without database
 */

import { Router } from "express";
import {
    forecastUTS,
    getCurrentUTS,
    computeUTS,
    shouldAlert,
    getDefaultThreshold,
    getWeights,
    getRiskLevel,
    getAvailableScenarios,
} from "../utils/utsEngine";
import { createChildLogger } from "../utils/logger";

const router = Router();
const logger = createChildLogger("uts-test");

/**
 * GET /api/v1/uts/test
 * Test the UTS engine with optional scenario and threshold
 * 
 * Query params:
 * - scenario: 'normal' | 'high-solar' | 'high-earth' | 'high-orbit' | 'critical' | 'low' | 'moderate'
 * - threshold: number (default from env UTS_THRESHOLD or 70)
 * - mock: 'true' | 'false' (default: true for this test endpoint)
 */
router.get("/test", async (req, res) => {
    try {
        const scenario = (req.query.scenario as string) || "normal";
        const threshold = parseInt((req.query.threshold as string) || String(getDefaultThreshold()), 10);
        const useMock = req.query.mock !== "false"; // Default to mock for testing

        logger.info("UTS test requested", { scenario, threshold, useMock });

        const result = await forecastUTS({
            mock: useMock,
            scenario,
        });

        const alert = shouldAlert(result.uts, threshold);

        res.json({
            uts: result.uts,
            components: result.components,
            riskLevel: result.riskLevel,
            alert,
            thresholdUsed: threshold,
            scenario,
            forecast: result.forecast,
            timestamp: result.timestamp,
            fallback: result.fallback || false,
        });
    } catch (err) {
        logger.error("UTS test failed", { error: String(err) });
        res.status(500).json({ error: "UTS test failed", details: String(err) });
    }
});

/**
 * GET /api/v1/uts/scenarios
 * List available test scenarios
 */
router.get("/scenarios", (req, res) => {
    res.json({
        scenarios: getAvailableScenarios(),
        defaultThreshold: getDefaultThreshold(),
        weights: getWeights(),
    });
});

/**
 * POST /api/v1/uts/compute
 * Compute UTS from provided component values (for testing custom inputs)
 * 
 * Body: { solar: number, earth: number, orbit: number, weights?: { solar, earth, orbit } }
 */
router.post("/compute", (req, res) => {
    try {
        const { solar, earth, orbit, weights } = req.body;

        if (typeof solar !== "number" || typeof earth !== "number" || typeof orbit !== "number") {
            res.status(400).json({ error: "solar, earth, and orbit must be numbers" });
            return;
        }

        const components = { solar, earth, orbit };
        const uts = computeUTS(components, weights);

        res.json({
            uts,
            components,
            riskLevel: getRiskLevel(uts),
            weights: weights || getWeights(),
            alert: shouldAlert(uts),
            thresholdUsed: getDefaultThreshold(),
        });
    } catch (err) {
        res.status(500).json({ error: "Computation failed", details: String(err) });
    }
});

/**
 * GET /api/v1/uts/current
 * Get current UTS without full forecast (lighter operation)
 */
router.get("/current", async (req, res) => {
    try {
        const useMock = req.query.mock === "true";
        const scenario = req.query.scenario as string | undefined;

        const result = await getCurrentUTS({ mock: useMock, scenario });

        res.json({
            uts: result.uts,
            components: result.components,
            riskLevel: getRiskLevel(result.uts),
            alert: shouldAlert(result.uts),
            timestamp: result.timestamp,
            fallback: result.fallback || false,
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to get current UTS", details: String(err) });
    }
});

export default router;
