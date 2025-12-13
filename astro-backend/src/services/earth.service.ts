import { db } from "../database";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("earth");

/**
 * Service layer for Earth hazard data operations
 */
export class EarthService {
    /**
     * Get latest earth hazard data from database
     */
    static async getLatest() {
        try {
            const result = await db.query(`
        SELECT *
        FROM earth_hazards
        ORDER BY timestamp DESC
        LIMIT 1;
      `);

            return result.rows[0] || null;
        } catch (err) {
            logger.error("DB Error fetching earth data", { error: String(err) });
            return null;
        }
    }

    /**
     * Format raw DB data for API response
     */
    static formatForResponse(data: any) {
        if (!data) {
            return {
                fires: [],
                flood_zones: 0,
                heat_anomalies: 0,
                message: "No Earth hazard data available yet — waiting for Laptop-1 ingestion"
            };
        }

        return {
            fireCount: data.fire_count,
            floodZones: data.flood_zones,
            heatAnomalies: data.heat_anomalies,
            timestamp: data.timestamp
        };
    }
}
