/**
 * NASA FIRMS (Fire Information for Resource Management System) API Service
 * Fetches real-time fire hotspot data from MODIS/VIIRS satellites
 */

import axios from "axios";
import fs from "fs";
import path from "path";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("firms-api");

const FIRMS_BASE = "https://firms.modaps.eosdis.nasa.gov/api";
const FIRMS_MAP_KEY = process.env.FIRMS_MAP_KEY || "";
const DATA_DIR = path.resolve(process.cwd(), "data");

export interface FireHotspot {
    latitude: number;
    longitude: number;
    brightness: number | null;
    confidence: number | null;
    acq_date: string;
    acq_time: string;
    satellite: string | null;
    instrument: string | null;
    frp: number | null; // Fire Radiative Power
    daynight: string | null;
}

export class FirmsApiService {
    /**
     * Check if we're in demo mode (no API key or explicitly set)
     */
    static isDemoMode(): boolean {
        return !FIRMS_MAP_KEY || process.env.DEMO_MODE === "true";
    }

    /**
     * Parse CSV data into hotspot records
     */
    static parseFirmsCsv(csvText: string): FireHotspot[] {
        const lines = csvText.split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) return [];

        const headers = lines[0].toLowerCase().split(",");
        const records: FireHotspot[] = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(",");
            const row: Record<string, string> = {};

            headers.forEach((h, idx) => {
                row[h.trim()] = values[idx]?.trim() || "";
            });

            const lat = parseFloat(row.latitude || row.lat || "");
            const lon = parseFloat(row.longitude || row.lon || "");

            if (!isFinite(lat) || !isFinite(lon)) continue;

            records.push({
                latitude: lat,
                longitude: lon,
                brightness: row.brightness ? parseFloat(row.brightness) : null,
                confidence: row.confidence ? parseFloat(row.confidence) : null,
                acq_date: row.acq_date || "",
                acq_time: row.acq_time || "",
                satellite: row.satellite || null,
                instrument: row.instrument || null,
                frp: row.frp ? parseFloat(row.frp) : null,
                daynight: row.daynight || null,
            });
        }

        return records;
    }

    /**
     * Load demo data from local CSV files
     */
    static loadDemoData(): FireHotspot[] {
        try {
            const samplePath = path.join(DATA_DIR, "sample_firms.csv");
            if (fs.existsSync(samplePath)) {
                const csv = fs.readFileSync(samplePath, "utf-8");
                const records = this.parseFirmsCsv(csv);
                logger.info("Demo FIRMS data loaded", { count: records.length });
                return records;
            }

            // Return synthetic demo data if no file exists
            logger.warn("No sample FIRMS file found, using synthetic data");
            return this.getSyntheticDemoData();
        } catch (error) {
            logger.error("Failed to load demo FIRMS data", { error: String(error) });
            return this.getSyntheticDemoData();
        }
    }

    /**
     * Generate synthetic demo data
     */
    static getSyntheticDemoData(): FireHotspot[] {
        const now = new Date();
        const dateStr = now.toISOString().split("T")[0];
        const timeStr = now.toTimeString().split(" ")[0].replace(/:/g, "").slice(0, 4);

        return [
            { latitude: 34.05, longitude: -118.24, brightness: 345.2, confidence: 85, acq_date: dateStr, acq_time: timeStr, satellite: "VIIRS", instrument: "NPP", frp: 23.4, daynight: "D" },
            { latitude: 36.77, longitude: -119.42, brightness: 312.8, confidence: 72, acq_date: dateStr, acq_time: timeStr, satellite: "VIIRS", instrument: "NPP", frp: 18.2, daynight: "D" },
            { latitude: -33.86, longitude: 151.21, brightness: 298.5, confidence: 68, acq_date: dateStr, acq_time: timeStr, satellite: "MODIS", instrument: "Terra", frp: 12.1, daynight: "N" },
            { latitude: 28.61, longitude: 77.23, brightness: 356.1, confidence: 92, acq_date: dateStr, acq_time: timeStr, satellite: "VIIRS", instrument: "NPP", frp: 31.5, daynight: "D" },
            { latitude: -23.55, longitude: -46.63, brightness: 287.3, confidence: 64, acq_date: dateStr, acq_time: timeStr, satellite: "MODIS", instrument: "Aqua", frp: 8.7, daynight: "D" },
        ];
    }

    /**
     * Fetch fire hotspots from FIRMS API
     */
    static async getFireHotspots(region: string = "world", days: number = 1): Promise<FireHotspot[]> {
        if (this.isDemoMode()) {
            logger.info("Using demo mode for FIRMS data");
            return this.loadDemoData();
        }

        try {
            const url = `${FIRMS_BASE}/area/csv/${FIRMS_MAP_KEY}/VIIRS_SNPP_NRT/${region}/${days}`;
            logger.debug("Fetching FIRMS data", { url: url.replace(FIRMS_MAP_KEY, "***") });

            const response = await axios.get(url, {
                timeout: 30000,
                responseType: "text",
            });

            const records = this.parseFirmsCsv(response.data);
            logger.info("FIRMS data fetched", { region, days, count: records.length });

            return records;
        } catch (error) {
            logger.error("Failed to fetch FIRMS data, falling back to demo", { error: String(error) });
            return this.loadDemoData();
        }
    }

    /**
     * Get India-specific fire data
     */
    static async getIndiaFireHotspots(): Promise<FireHotspot[]> {
        const allHotspots = await this.getFireHotspots();
        // Filter for India bounding box: lat 6-36, lon 68-97
        return allHotspots.filter(h =>
            h.latitude >= 6 && h.latitude <= 36 &&
            h.longitude >= 68 && h.longitude <= 97
        );
    }

    /**
     * Get fire summary statistics
     */
    static async getFireSummary(): Promise<{
        hotspots: FireHotspot[];
        summary: {
            totalFires: number;
            highConfidence: number;
            avgBrightness: number;
            maxFRP: number;
        };
    }> {
        const hotspots = await this.getFireHotspots();

        const highConfidence = hotspots.filter(h => (h.confidence || 0) >= 80).length;
        const avgBrightness = hotspots.length > 0
            ? hotspots.reduce((sum, h) => sum + (h.brightness || 0), 0) / hotspots.length
            : 0;
        const maxFRP = Math.max(0, ...hotspots.map(h => h.frp || 0));

        return {
            hotspots,
            summary: {
                totalFires: hotspots.length,
                highConfidence,
                avgBrightness: Math.round(avgBrightness * 10) / 10,
                maxFRP: Math.round(maxFRP * 10) / 10,
            },
        };
    }
}
