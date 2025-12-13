/**
 * NASA DONKI API Service
 * Fetches real-time solar flare and CME (Coronal Mass Ejection) data
 */

import axios from "axios";
import { createChildLogger } from "../utils/logger";

const logger = createChildLogger("nasa-api");

const NASA_API_KEY = process.env.NASA_API_KEY || "DEMO_KEY";
const BASE_URL = "https://api.nasa.gov/DONKI";

export interface SolarFlare {
  flrID: string;
  classType: string;
  beginTime: string;
  peakTime: string;
  endTime: string;
  sourceLocation: string;
  activeRegionNum: number | null;
  linkedEvents: any[] | null;
}

export interface CMEEvent {
  activityID: string;
  startTime: string;
  sourceLocation: string;
  activeRegionNum: number | null;
  note: string;
  cmeAnalyses: any[] | null;
  linkedEvents: any[] | null;
}

export class NasaApiService {
  /**
   * Fetch solar flares from NASA DONKI API
   * @param startDate - Start date (YYYY-MM-DD)
   * @param endDate - End date (YYYY-MM-DD)
   */
  static async getSolarFlares(startDate?: string, endDate?: string): Promise<SolarFlare[]> {
    try {
      const now = new Date();
      const end = endDate || now.toISOString().split("T")[0];
      const start = startDate || new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      const url = `${BASE_URL}/FLR?startDate=${start}&endDate=${end}&api_key=${NASA_API_KEY}`;
      logger.debug("Fetching solar flares", { url: url.replace(NASA_API_KEY, "***") });

      const response = await axios.get(url, { timeout: 15000 });
      const flares = response.data || [];

      logger.info("Solar flares fetched", { count: flares.length, timeRange: `${start} to ${end}` });
      return flares;
    } catch (error) {
      logger.error("Failed to fetch solar flares", { error: String(error) });
      throw error;
    }
  }

  /**
   * Fetch CME events from NASA DONKI API
   * @param startDate - Start date (YYYY-MM-DD)
   * @param endDate - End date (YYYY-MM-DD)
   */
  static async getCMEEvents(startDate?: string, endDate?: string): Promise<CMEEvent[]> {
    try {
      const now = new Date();
      const end = endDate || now.toISOString().split("T")[0];
      const start = startDate || new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      const url = `${BASE_URL}/CME?startDate=${start}&endDate=${end}&api_key=${NASA_API_KEY}`;
      logger.debug("Fetching CME events", { url: url.replace(NASA_API_KEY, "***") });

      const response = await axios.get(url, { timeout: 15000 });
      const events = response.data || [];

      logger.info("CME events fetched", { count: events.length, timeRange: `${start} to ${end}` });
      return events;
    } catch (error) {
      logger.error("Failed to fetch CME events", { error: String(error) });
      throw error;
    }
  }

  /**
   * Get combined solar activity data (flares + CME)
   */
  static async getSolarActivity(): Promise<{
    flares: SolarFlare[];
    cme: CMEEvent[];
    summary: { flareCount: number; cmeCount: number; maxFlareClass: string };
  }> {
    try {
      const [flares, cme] = await Promise.all([
        this.getSolarFlares(),
        this.getCMEEvents(),
      ]);

      // Determine max flare class (X > M > C > B > A)
      const classOrder = ["A", "B", "C", "M", "X"];
      let maxFlareClass = "None";
      for (const flare of flares) {
        const flareClass = flare.classType?.[0]?.toUpperCase() || "";
        if (classOrder.indexOf(flareClass) > classOrder.indexOf(maxFlareClass[0] || "")) {
          maxFlareClass = flare.classType || maxFlareClass;
        }
      }

      return {
        flares,
        cme,
        summary: {
          flareCount: flares.length,
          cmeCount: cme.length,
          maxFlareClass,
        },
      };
    } catch (error) {
      logger.error("Failed to get solar activity", { error: String(error) });
      throw error;
    }
  }
}
