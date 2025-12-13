/**
 * NOAA Space Weather Prediction Center API Service
 * Fetches real-time Kp Index, Solar Wind, and X-Ray Flux data
 */

import axios from "axios";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("noaa-api");

const NOAA_BASE = "https://services.swpc.noaa.gov/json";

export interface KpIndexData {
    time_tag: string;
    kp_index: number;
    kp: string;
    observed: string;
    noaa_scale: string;
}

export interface SolarWindData {
    time_tag: string;
    speed: number;
    density: number;
    temperature: number;
    bz: number;
    bt: number;
}

export interface XrayFluxData {
    time_tag: string;
    satellite: number;
    flux: number;
    observed_flux: number;
    energy: string;
}

export class NoaaApiService {
    /**
     * Fetch current Kp Index (geomagnetic storm indicator)
     */
    static async getKpIndex(): Promise<KpIndexData[]> {
        try {
            const url = `${NOAA_BASE}/planetary_k_index_1m.json`;
            logger.debug("Fetching Kp Index", { url });

            const response = await axios.get(url, { timeout: 10000 });
            const data = response.data || [];

            // Return last 24 readings (1-minute intervals = 24 hours of data subset)
            const recent = data.slice(-1440); // Last 24 hours
            logger.info("Kp Index fetched", { totalRecords: data.length, returned: recent.length });

            return recent;
        } catch (error) {
            logger.error("Failed to fetch Kp Index", { error: String(error) });
            throw error;
        }
    }

    /**
     * Fetch latest Kp Index value
     */
    static async getLatestKp(): Promise<{ kpIndex: number; kpScale: string; timestamp: string }> {
        try {
            const data = await this.getKpIndex();
            if (data.length === 0) {
                return { kpIndex: 0, kpScale: "G0", timestamp: new Date().toISOString() };
            }

            const latest = data[data.length - 1];
            return {
                kpIndex: typeof latest.kp_index === "number" ? latest.kp_index : parseFloat(latest.kp) || 0,
                kpScale: latest.noaa_scale || "G0",
                timestamp: latest.time_tag,
            };
        } catch (error) {
            logger.error("Failed to get latest Kp", { error: String(error) });
            return { kpIndex: 0, kpScale: "G0", timestamp: new Date().toISOString() };
        }
    }

    /**
     * Fetch DSCOVR real-time solar wind data
     */
    static async getSolarWind(): Promise<SolarWindData[]> {
        try {
            const url = `${NOAA_BASE}/dscovr/dscovr_mag_1m.json`;
            logger.debug("Fetching Solar Wind", { url });

            const response = await axios.get(url, { timeout: 10000 });
            const data = response.data || [];

            logger.info("Solar Wind fetched", { totalRecords: data.length });
            return data.slice(-60); // Last hour of 1-min readings
        } catch (error) {
            logger.error("Failed to fetch Solar Wind", { error: String(error) });
            throw error;
        }
    }

    /**
     * Get latest solar wind speed
     */
    static async getLatestSolarWind(): Promise<{ speed: number; density: number; timestamp: string }> {
        try {
            const plasmaUrl = `${NOAA_BASE}/dscovr/dscovr_plasma_1m.json`;
            const response = await axios.get(plasmaUrl, { timeout: 10000 });
            const data = response.data || [];

            if (data.length === 0) {
                return { speed: 0, density: 0, timestamp: new Date().toISOString() };
            }

            const latest = data[data.length - 1];
            return {
                speed: latest.proton_speed || 0,
                density: latest.proton_density || 0,
                timestamp: latest.time_tag,
            };
        } catch (error) {
            logger.error("Failed to get latest solar wind", { error: String(error) });
            return { speed: 0, density: 0, timestamp: new Date().toISOString() };
        }
    }

    /**
     * Fetch GOES X-Ray Flux data
     */
    static async getXrayFlux(): Promise<XrayFluxData[]> {
        try {
            const url = `${NOAA_BASE}/goes/primary/xrays-7-day.json`;
            logger.debug("Fetching X-Ray Flux", { url });

            const response = await axios.get(url, { timeout: 10000 });
            const data = response.data || [];

            logger.info("X-Ray Flux fetched", { totalRecords: data.length });
            return data.slice(-100); // Last 100 readings
        } catch (error) {
            logger.error("Failed to fetch X-Ray flux", { error: String(error) });
            throw error;
        }
    }

    /**
     * Get latest X-Ray flux value
     */
    static async getLatestXrayFlux(): Promise<{ flux: number; magnitude: string; timestamp: string }> {
        try {
            const data = await this.getXrayFlux();
            if (data.length === 0) {
                return { flux: 0, magnitude: "A", timestamp: new Date().toISOString() };
            }

            const latest = data[data.length - 1];
            const flux = latest.flux || 0;

            // Determine magnitude class
            let magnitude = "A";
            if (flux >= 1e-4) magnitude = "X";
            else if (flux >= 1e-5) magnitude = "M";
            else if (flux >= 1e-6) magnitude = "C";
            else if (flux >= 1e-7) magnitude = "B";

            return {
                flux,
                magnitude,
                timestamp: latest.time_tag,
            };
        } catch (error) {
            logger.error("Failed to get latest X-Ray flux", { error: String(error) });
            return { flux: 0, magnitude: "A", timestamp: new Date().toISOString() };
        }
    }

    /**
     * Get combined NOAA solar data
     */
    static async getSolarSummary(): Promise<{
        kp: { kpIndex: number; kpScale: string; timestamp: string };
        wind: { speed: number; density: number; timestamp: string };
        xray: { flux: number; magnitude: string; timestamp: string };
    }> {
        const [kp, wind, xray] = await Promise.all([
            this.getLatestKp(),
            this.getLatestSolarWind(),
            this.getLatestXrayFlux(),
        ]);

        return { kp, wind, xray };
    }
}
