import { SolarService } from "./solar.service";
import { EarthService } from "./earth.service";
import { OrbitService } from "./orbit.service";
import { calculateSolarScore } from "../utils/scoring/solarScore";
import { calculateEarthScore } from "../utils/scoring/earthScore";
import { calculateOrbitScore } from "../utils/scoring/orbitScore";
import { forecastUTS } from "../utils/scoring/forecastUTS";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("threat");

// In-memory UTS history for lightweight forecasting
const utsHistory: number[] = [];
const MAX_HISTORY = 48;

/**
 * Service layer for Unified Threat Score operations
 */
export class ThreatService {
    /**
     * Calculate the Unified Threat Score
     */
    static calculateUTS({ solar, earth, orbit }: any) {
        const solarScore = calculateSolarScore(solar);
        const earthScore = calculateEarthScore(earth);
        const orbitScore = calculateOrbitScore(orbit);

        const uts = Math.round(
            0.5 * solarScore + 0.3 * earthScore + 0.2 * orbitScore
        );

        logger.debug("UTS calculated", { uts, solarScore, earthScore, orbitScore });

        return {
            uts,
            breakdown: {
                solar: solarScore,
                earth: earthScore,
                orbit: orbitScore
            }
        };
    }

    /**
     * Get full threat analysis including forecast
     */
    static async getFullAnalysis() {
        const solarData = await SolarService.getLatest();
        const earthData = await EarthService.getLatest();
        const orbitData = await OrbitService.getLatest();

        // If ingestion hasn't run yet, return placeholder
        if (!solarData || !earthData || !orbitData) {
            logger.info("Waiting for data ingestion");
            return {
                uts: 0,
                breakdown: { solar: 0, earth: 0, orbit: 0 },
                forecast: { next6: 0, next12: 0, next24: 0 },
                message: "Waiting for ingestion from Laptop-1",
                timestamp: new Date().toISOString()
            };
        }

        // Normalize DB rows into scoring inputs
        const solar = {
            kpIndex: Number(solarData.kp_index) ?? 0,
            xrayFlux: Number(solarData.xray_flux) ?? 0,
            windSpeed: Number(solarData.solar_wind_speed) ?? 0
        };

        const earth = {
            fireCount: Number(earthData.fire_count) ?? 0,
            floodZones: Number(earthData.flood_zones) ?? 0,
            heatAnomalies: Number(earthData.heat_anomalies) ?? 0
        };

        const orbit = {
            debrisCount: Array.isArray(orbitData) ? orbitData.filter((o: any) => o.type === "debris").length : 0,
            conjunctionEvents: 0,
            satelliteCount: Array.isArray(orbitData) ? orbitData.filter((o: any) => o.type === "satellite").length : 0
        };

        const result = this.calculateUTS({ solar, earth, orbit });

        // Maintain history
        utsHistory.push(result.uts);
        if (utsHistory.length > MAX_HISTORY) utsHistory.shift();

        // Compute forecast
        const forecast = forecastUTS(utsHistory);

        // Log high threat levels
        if (result.uts >= 60) {
            logger.warn("High threat level detected", { uts: result.uts, riskLevel: this.getRiskLevel(result.uts) });
        }

        return {
            ...result,
            forecast,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Get risk level from UTS score
     */
    static getRiskLevel(uts: number): string {
        if (uts < 30) return "Low";
        if (uts < 60) return "Moderate";
        if (uts < 80) return "High";
        return "Severe";
    }
}
