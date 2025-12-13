/**
 * UTS (Unified Threat Score) Scoring Engine
 * Pluggable engine that supports both DB and mock data sources
 */

import { createChildLogger } from "./logger";
import { getMockComponents, MockScenario, getAvailableScenarios } from "./mockData";
import { SolarService } from "../services/solar.service";
import { EarthService } from "../services/earth.service";
import { OrbitService } from "../services/orbit.service";
import { calculateSolarScore } from "./scoring/solarScore";
import { calculateEarthScore } from "./scoring/earthScore";
import { calculateOrbitScore } from "./scoring/orbitScore";
import { forecastUTS as forecastFromHistory } from "./scoring/forecastUTS";

const logger = createChildLogger("utsEngine");

// -----------------------------------------
// Types
// -----------------------------------------

export interface UTSComponents {
  solar: number;
  earth: number;
  orbit: number;
}

export interface UTSWeights {
  solar: number;
  earth: number;
  orbit: number;
}

export interface UTSResult {
  uts: number;
  components: UTSComponents;
  timestamp: string;
  fallback?: boolean;
  scenario?: string;
}

export interface UTSForecast {
  next6: number;
  next12: number;
  next24: number;
}

export interface FullUTSResult extends UTSResult {
  forecast: UTSForecast;
  riskLevel: string;
}

// -----------------------------------------
// Configuration
// -----------------------------------------

/**
 * Check if mock mode is enabled
 */
export function isMockMode(): boolean {
  return process.env.MOCK_DB === "true";
}

/**
 * Get default UTS threshold from env
 */
export function getDefaultThreshold(): number {
  return parseInt(process.env.UTS_THRESHOLD || "70", 10);
}

/**
 * Get weights from environment or defaults
 */
export function getWeights(): UTSWeights {
  return {
    solar: parseFloat(process.env.UTS_WEIGHTS_SOLAR || "0.5"),
    earth: parseFloat(process.env.UTS_WEIGHTS_EARTH || "0.3"),
    orbit: parseFloat(process.env.UTS_WEIGHTS_ORBIT || "0.2"),
  };
}

// -----------------------------------------
// Core Scoring Functions
// -----------------------------------------

/**
 * Compute UTS from component scores with weights
 * @param components - Individual component scores (0-100 each)
 * @param weights - Optional weight overrides
 * @returns Normalized UTS score (0-100)
 */
export function computeUTS(
  components: UTSComponents,
  weights: UTSWeights = getWeights()
): number {
  const { solar, earth, orbit } = components;
  const totalWeight = weights.solar + weights.earth + weights.orbit;

  // Normalize weights if they don't sum to 1
  const normalizedWeights = {
    solar: weights.solar / totalWeight,
    earth: weights.earth / totalWeight,
    orbit: weights.orbit / totalWeight,
  };

  const uts = Math.round(
    normalizedWeights.solar * solar +
    normalizedWeights.earth * earth +
    normalizedWeights.orbit * orbit
  );

  // Clamp to 0-100
  return Math.max(0, Math.min(100, uts));
}

/**
 * Get risk level string from UTS score
 */
export function getRiskLevel(uts: number): string {
  if (uts < 30) return "Low";
  if (uts < 60) return "Moderate";
  if (uts < 80) return "High";
  return "Severe";
}

/**
 * Check if UTS exceeds threshold (triggers alert)
 */
export function shouldAlert(uts: number, threshold: number = getDefaultThreshold()): boolean {
  return uts >= threshold;
}

// -----------------------------------------
// Data Fetching (DB or Mock)
// -----------------------------------------

/**
 * Fetch component scores from DB
 */
async function fetchFromDB(): Promise<UTSComponents | null> {
  try {
    const solarData = await SolarService.getLatest();
    const earthData = await EarthService.getLatest();
    const orbitData = await OrbitService.getLatest();

    if (!solarData || !earthData || !orbitData) {
      logger.warn("Missing data from DB sources");
      return null;
    }

    // Calculate scores from raw data
    const solar = calculateSolarScore({
      kpIndex: Number(solarData.kp_index) ?? 0,
      xrayFlux: Number(solarData.xray_flux) ?? 0,
      windSpeed: Number(solarData.solar_wind_speed) ?? 0,
    });

    const earth = calculateEarthScore({
      fireCount: Number(earthData.fire_count) ?? 0,
      floodZones: Number(earthData.flood_zones) ?? 0,
      heatAnomalies: Number(earthData.heat_anomalies) ?? 0,
    });

    const orbitObjects = Array.isArray(orbitData) ? orbitData : [];
    const orbit = calculateOrbitScore({
      debrisCount: orbitObjects.filter((o: any) => o.type === "debris").length,
      conjunctionEvents: 0,
      satelliteCount: orbitObjects.filter((o: any) => o.type === "satellite").length,
    });

    return { solar, earth, orbit };
  } catch (err) {
    logger.error("DB fetch failed", { error: String(err) });
    return null;
  }
}

/**
 * Fetch component scores from mock data
 */
function fetchFromMock(scenario?: string): UTSComponents {
  const mockData = getMockComponents(scenario);
  logger.debug("Using mock data", { scenario, data: mockData });
  return mockData;
}

// -----------------------------------------
// Main API
// -----------------------------------------

// In-memory history for forecasting
const utsHistory: number[] = [];
const MAX_HISTORY = 48;

export interface ForecastOptions {
  mock?: boolean;
  scenario?: string;
  weights?: UTSWeights;
}

/**
 * Main UTS forecast function
 * Fetches data from DB or mocks, computes UTS, and provides forecast
 * 
 * @param options - Optional configuration
 * @returns Full UTS result with forecast
 */
export async function forecastUTS(options: ForecastOptions = {}): Promise<FullUTSResult> {
  const useMock = options.mock ?? isMockMode();
  const weights = options.weights ?? getWeights();
  
  let components: UTSComponents;
  let fallback = false;
  
  if (useMock) {
    components = fetchFromMock(options.scenario);
  } else {
    const dbData = await fetchFromDB();
    if (dbData) {
      components = dbData;
    } else {
      // Fallback to mock if DB fails
      logger.warn("Falling back to mock data due to DB unavailability");
      components = fetchFromMock(options.scenario);
      fallback = true;
    }
  }

  const uts = computeUTS(components, weights);

  // Maintain history
  utsHistory.push(uts);
  if (utsHistory.length > MAX_HISTORY) utsHistory.shift();

  // Compute forecast
  const forecast = forecastFromHistory(utsHistory);

  const result: FullUTSResult = {
    uts,
    components,
    forecast,
    riskLevel: getRiskLevel(uts),
    timestamp: new Date().toISOString(),
  };

  if (fallback) {
    result.fallback = true;
  }

  if (options.scenario) {
    result.scenario = options.scenario;
  }

  return result;
}

/**
 * Get current UTS without forecast (lighter operation)
 */
export async function getCurrentUTS(options: ForecastOptions = {}): Promise<UTSResult> {
  const useMock = options.mock ?? isMockMode();
  const weights = options.weights ?? getWeights();

  let components: UTSComponents;
  let fallback = false;

  if (useMock) {
    components = fetchFromMock(options.scenario);
  } else {
    const dbData = await fetchFromDB();
    if (dbData) {
      components = dbData;
    } else {
      components = fetchFromMock(options.scenario);
      fallback = true;
    }
  }

  const uts = computeUTS(components, weights);

  const result: UTSResult = {
    uts,
    components,
    timestamp: new Date().toISOString(),
  };

  if (fallback) result.fallback = true;
  if (options.scenario) result.scenario = options.scenario;

  return result;
}

// Re-export for convenience
export { getAvailableScenarios };
