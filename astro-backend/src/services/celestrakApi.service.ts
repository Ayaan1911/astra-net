/**
 * CelesTrak TLE API Service
 * Fetches real-time satellite Two-Line Element (TLE) data
 */

import axios from "axios";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("celestrak-api");

const CELESTRAK_BASE = "https://celestrak.org/NORAD/elements";

export interface TLERecord {
    name: string;
    line1: string;
    line2: string;
    noradId?: string;
}

export interface SatelliteCategory {
    name: string;
    endpoint: string;
    description: string;
}

export const SATELLITE_CATEGORIES: SatelliteCategory[] = [
    { name: "active", endpoint: "active.txt", description: "Active Satellites" },
    { name: "stations", endpoint: "stations.txt", description: "Space Stations (ISS, Tiangong)" },
    { name: "starlink", endpoint: "starlink.txt", description: "Starlink Satellites" },
    { name: "gps", endpoint: "gps-ops.txt", description: "GPS Operational" },
    { name: "weather", endpoint: "weather.txt", description: "Weather Satellites" },
    { name: "debris", endpoint: "cosmos-2251-debris.txt", description: "Cosmos 2251 Debris" },
];

export class CelestrakApiService {
    /**
     * Parse TLE text format into structured records
     */
    static parseTLE(tleText: string): TLERecord[] {
        const lines = tleText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const records: TLERecord[] = [];

        for (let i = 0; i < lines.length; i += 3) {
            if (i + 2 >= lines.length) break;

            const name = lines[i];
            const line1 = lines[i + 1];
            const line2 = lines[i + 2];

            // Validate TLE format
            if (!line1.startsWith("1 ") || !line2.startsWith("2 ")) {
                continue;
            }

            // Extract NORAD ID from line 1 (columns 3-7)
            const noradId = line1.substring(2, 7).trim();

            records.push({ name, line1, line2, noradId });
        }

        return records;
    }

    /**
     * Fetch TLE data for a specific category
     */
    static async getTLEByCategory(category: string): Promise<TLERecord[]> {
        try {
            const cat = SATELLITE_CATEGORIES.find(c => c.name === category);
            const endpoint = cat?.endpoint || `${category}.txt`;
            const url = `${CELESTRAK_BASE}/gp.php?GROUP=${category}&FORMAT=tle`;

            logger.debug("Fetching TLE data", { category, url });

            const response = await axios.get(url, {
                timeout: 30000,
                headers: { "User-Agent": "ASTRA-NET/1.0" },
                responseType: "text",
            });

            const records = this.parseTLE(response.data);
            logger.info("TLE data fetched", { category, count: records.length });

            return records;
        } catch (error) {
            logger.error("Failed to fetch TLE data", { category, error: String(error) });
            throw error;
        }
    }

    /**
     * Fetch active satellite TLEs
     */
    static async getActiveSatellites(limit: number = 500): Promise<TLERecord[]> {
        const records = await this.getTLEByCategory("active");
        return records.slice(0, limit);
    }

    /**
     * Fetch Starlink satellite TLEs
     */
    static async getStarlinkSatellites(): Promise<TLERecord[]> {
        return this.getTLEByCategory("starlink");
    }

    /**
     * Fetch space station TLEs (ISS, Tiangong, etc.)
     */
    static async getSpaceStations(): Promise<TLERecord[]> {
        return this.getTLEByCategory("stations");
    }

    /**
     * Fetch debris TLEs
     */
    static async getDebris(): Promise<TLERecord[]> {
        try {
            // Multiple debris sources
            const [cosmos] = await Promise.all([
                this.getTLEByCategory("cosmos-2251-debris").catch(() => []),
            ]);

            return cosmos;
        } catch (error) {
            logger.error("Failed to fetch debris TLE", { error: String(error) });
            return [];
        }
    }

    /**
     * Get combined orbital data summary
     */
    static async getOrbitalSummary(): Promise<{
        satellites: TLERecord[];
        stations: TLERecord[];
        debris: TLERecord[];
        counts: { satellites: number; stations: number; debris: number; total: number };
    }> {
        const [satellites, stations, debris] = await Promise.all([
            this.getActiveSatellites(300),
            this.getSpaceStations(),
            this.getDebris(),
        ]);

        return {
            satellites,
            stations,
            debris,
            counts: {
                satellites: satellites.length,
                stations: stations.length,
                debris: debris.length,
                total: satellites.length + stations.length + debris.length,
            },
        };
    }
}
