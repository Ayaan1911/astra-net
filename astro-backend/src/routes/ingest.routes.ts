/**
 * Ingest Routes - Frontend Contract Endpoints
 * GET /api/ingest/solar - Solar data (NOAA + NASA DONKI)
 * GET /api/ingest/firms - Fire/Earth hazard data (FIRMS)
 * GET /api/ingest/tle   - TLE/satellite orbit data (CelesTrak)
 */

import { Router, Request, Response } from "express";
import { NoaaApiService } from "../services/noaaApi.service";
import { NasaApiService } from "../services/nasaApi.service";
import { CelestrakApiService } from "../services/celestrakApi.service";
import { FirmsApiService } from "../services/firmsApi.service";
import { createChildLogger } from "../utils/logger";

const router = Router();
const logger = createChildLogger("ingest-routes");

// Demo data for fallback
const DEMO_SOLAR = {
    kpIndex: 4.5,
    xrayFlux: 2.3e-6,
    solarWind: { speed: 450, density: 5.2 },
    flares: [
        { classType: "M1.2", beginTime: "2024-01-15T10:30:00Z", peakTime: "2024-01-15T10:45:00Z" },
        { classType: "C5.8", beginTime: "2024-01-14T08:15:00Z", peakTime: "2024-01-14T08:22:00Z" },
    ],
    cme: [
        { activityID: "2024-01-15-00001", startTime: "2024-01-15T06:00:00Z", sourceLocation: "N15W25" },
    ],
    solarScore: 52,
    timestamp: new Date().toISOString(),
};

const DEMO_TLE = {
    satellites: [
        { name: "ISS (ZARYA)", noradId: "25544", line1: "1 25544U 98067A   24015.50000000  .00000000  00000-0  00000-0 0    09", line2: "2 25544  51.6400 100.0000 0001000   0.0000   0.0000 15.50000000000009" },
        { name: "STARLINK-1234", noradId: "48000", line1: "1 48000U 21001A   24015.50000000  .00000000  00000-0  00000-0 0    09", line2: "2 48000  53.0000 200.0000 0001000   0.0000   0.0000 15.06000000000009" },
    ],
    debris: [
        { name: "COSMOS 2251 DEB", noradId: "34454", line1: "1 34454U 09013XX  24015.50000000  .00000000  00000-0  00000-0 0    09", line2: "2 34454  74.0000 150.0000 0100000   0.0000   0.0000 14.20000000000009" },
    ],
    counts: { satellites: 2, stations: 1, debris: 1, total: 4 },
    orbitScore: 45,
    timestamp: new Date().toISOString(),
};

const DEMO_FIRMS = {
    fires: [
        { latitude: 34.05, longitude: -118.24, brightness: 345.2, confidence: 85, acq_date: "2024-01-15", satellite: "VIIRS" },
        { latitude: 28.61, longitude: 77.23, brightness: 356.1, confidence: 92, acq_date: "2024-01-15", satellite: "VIIRS" },
        { latitude: -33.86, longitude: 151.21, brightness: 298.5, confidence: 68, acq_date: "2024-01-15", satellite: "MODIS" },
    ],
    summary: { totalFires: 3, highConfidence: 2, avgBrightness: 333.3 },
    earthScore: 38,
    timestamp: new Date().toISOString(),
};

/**
 * GET /api/ingest/solar
 * Fetch solar data from NOAA and NASA DONKI
 * Supports ?demo=true for fallback
 */
router.get("/solar", async (req: Request, res: Response) => {
    const isDemo = req.query.demo === "true";

    if (isDemo) {
        logger.info("Solar endpoint: using demo data");
        return res.json({ ...DEMO_SOLAR, demo: true });
    }

    try {
        const [noaaSummary, nasaActivity] = await Promise.all([
            NoaaApiService.getSolarSummary(),
            NasaApiService.getSolarActivity().catch(() => ({ flares: [], cme: [], summary: { flareCount: 0, cmeCount: 0, maxFlareClass: "None" } })),
        ]);

        // Calculate solar score (0-100)
        const kpScore = Math.min(noaaSummary.kp.kpIndex * 10, 40);
        const xrayScore = Math.min(noaaSummary.xray.flux * 5000, 30);
        const windScore = Math.min((noaaSummary.wind.speed / 800) * 30, 30);
        const solarScore = Math.round(kpScore + xrayScore + windScore);

        res.json({
            kpIndex: noaaSummary.kp.kpIndex,
            kpScale: noaaSummary.kp.kpScale,
            xrayFlux: noaaSummary.xray.flux,
            xrayMagnitude: noaaSummary.xray.magnitude,
            solarWind: {
                speed: noaaSummary.wind.speed,
                density: noaaSummary.wind.density,
            },
            flares: nasaActivity.flares.slice(0, 10),
            cme: nasaActivity.cme.slice(0, 5),
            summary: nasaActivity.summary,
            solarScore,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        logger.error("Solar endpoint failed, returning demo", { error: String(error) });
        res.json({ ...DEMO_SOLAR, demo: true, error: "Live API unavailable" });
    }
});

/**
 * GET /api/ingest/firms
 * Fetch fire hotspot data from NASA FIRMS
 * Supports ?demo=true for fallback
 */
router.get("/firms", async (req: Request, res: Response) => {
    const isDemo = req.query.demo === "true";

    if (isDemo) {
        logger.info("FIRMS endpoint: using demo data");
        return res.json({ ...DEMO_FIRMS, demo: true });
    }

    try {
        const { hotspots, summary } = await FirmsApiService.getFireSummary();

        // Calculate earth score (0-100)
        const fireScore = Math.min(summary.totalFires * 0.5, 40);
        const confidenceScore = Math.min(summary.highConfidence * 2, 30);
        const intensityScore = Math.min(summary.avgBrightness / 10, 30);
        const earthScore = Math.round(fireScore + confidenceScore + intensityScore);

        res.json({
            fires: hotspots.slice(0, 100), // Limit to 100 hotspots
            summary,
            earthScore,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        logger.error("FIRMS endpoint failed, returning demo", { error: String(error) });
        res.json({ ...DEMO_FIRMS, demo: true, error: "Live API unavailable" });
    }
});

/**
 * GET /api/ingest/tle
 * Fetch TLE/satellite orbit data from CelesTrak
 * Supports ?demo=true for fallback
 */
router.get("/tle", async (req: Request, res: Response) => {
    const isDemo = req.query.demo === "true";

    if (isDemo) {
        logger.info("TLE endpoint: using demo data");
        return res.json({ ...DEMO_TLE, demo: true });
    }

    try {
        const orbitalData = await CelestrakApiService.getOrbitalSummary();

        // Calculate orbit score (0-100)
        const debrisScore = Math.min(orbitalData.counts.debris / 10, 50);
        const satScore = Math.min(orbitalData.counts.satellites / 100, 30);
        const congestionScore = Math.min(orbitalData.counts.total / 200, 20);
        const orbitScore = Math.round(debrisScore + satScore + congestionScore);

        res.json({
            satellites: orbitalData.satellites.slice(0, 50),
            stations: orbitalData.stations,
            debris: orbitalData.debris.slice(0, 20),
            counts: orbitalData.counts,
            orbitScore,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        logger.error("TLE endpoint failed, returning demo", { error: String(error) });
        res.json({ ...DEMO_TLE, demo: true, error: "Live API unavailable" });
    }
});

export default router;
