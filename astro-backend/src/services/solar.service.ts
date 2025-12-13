import { db } from "../database";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("solar");

/**
 * Service layer for Solar data operations
 */
export class SolarService {
    /**
     * Get latest solar event data from database
     */
    static async getLatest() {
        try {
            const result = await db.query(`
        SELECT *
        FROM solar_events
        ORDER BY timestamp DESC
        LIMIT 1;
      `);

            return result.rows[0] || null;
        } catch (err) {
            logger.error("DB Error fetching solar data", { error: String(err) });
            return null;
        }
    }

    /**
     * Format raw DB data for API response
     */
    static formatForResponse(data: any) {
        if (!data) {
            return {
                kpIndex: 0,
                xrayFlux: 0,
                solarWind: { speed: 0 },
                events: [],
                message: "No solar data available yet — waiting for Laptop-1 ingestion"
            };
        }

        return {
            kpIndex: data.kp_index,
            xrayFlux: data.xray_flux,
            solarWind: { speed: data.solar_wind_speed },
            events: data.events,
            timestamp: data.timestamp
        };
    }
}
