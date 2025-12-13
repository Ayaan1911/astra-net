import { db } from "../database";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("orbit");

/**
 * Service layer for Orbit data operations
 */
export class OrbitService {
    /**
     * Get latest orbit objects from database
     */
    static async getLatest() {
        try {
            const result = await db.query(`
        SELECT *
        FROM orbit_objects
        ORDER BY timestamp DESC
        LIMIT 500;
      `);

            return result.rows || [];
        } catch (err) {
            logger.error("DB Error fetching orbit data", { error: String(err) });
            return [];
        }
    }

    /**
     * Get orbit objects for the orbit route (with more details)
     */
    static async getLatestObjects() {
        const sql = `
      SELECT name, type, x, y, z, timestamp
      FROM orbit_objects
      ORDER BY timestamp DESC
      LIMIT 300;
    `;

        const result = await db.query(sql);
        return result.rows;
    }

    /**
     * Detect potential collisions between objects
     */
    static detectCollisions(objects: any[]) {
        const threshold = 20; // km
        const collisions = [];

        for (let i = 0; i < objects.length; i++) {
            for (let j = i + 1; j < objects.length; j++) {
                const a = objects[i];
                const b = objects[j];

                const dist = Math.sqrt(
                    (a.x - b.x) ** 2 +
                    (a.y - b.y) ** 2 +
                    (a.z - b.z) ** 2
                );

                if (dist < threshold) {
                    collisions.push({
                        satA: a.name,
                        satB: b.name,
                        distance: Math.round(dist),
                    });
                }
            }
        }

        if (collisions.length > 0) {
            logger.warn("Collision alerts detected", { count: collisions.length });
        }

        return collisions;
    }

    /**
     * Format orbit data for API response
     */
    static formatForResponse(objects: any[]) {
        const collisions = this.detectCollisions(objects);

        return {
            satellites: objects.filter(o => o.type === "satellite"),
            debris: objects.filter(o => o.type === "debris"),
            conjunctions: collisions
        };
    }
}
