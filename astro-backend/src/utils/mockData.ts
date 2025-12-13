/**
 * Mock Data Generators for UTS Scoring Engine
 * Provides deterministic, seedable mock data for testing without DB
 */

export interface MockComponent {
    score: number;
    source: "mock";
}

export interface MockScenario {
    solar: number;
    earth: number;
    orbit: number;
}

/**
 * Predefined test scenarios for deterministic testing
 */
export const SCENARIOS: Record<string, MockScenario> = {
    normal: { solar: 25, earth: 20, orbit: 15 },
    "high-solar": { solar: 85, earth: 30, orbit: 25 },
    "high-earth": { solar: 30, earth: 80, orbit: 25 },
    "high-orbit": { solar: 30, earth: 25, orbit: 85 },
    critical: { solar: 90, earth: 85, orbit: 80 },
    low: { solar: 10, earth: 5, orbit: 8 },
    moderate: { solar: 50, earth: 45, orbit: 40 },
};

/**
 * Get mock solar data
 * @param scenario - Optional scenario name for deterministic values
 */
export function getMockSolar(scenario?: string): MockComponent {
    const scenarioData = scenario && SCENARIOS[scenario];
    return {
        score: scenarioData?.solar ?? Math.floor(Math.random() * 50) + 20,
        source: "mock",
    };
}

/**
 * Get mock earth data
 * @param scenario - Optional scenario name for deterministic values
 */
export function getMockEarth(scenario?: string): MockComponent {
    const scenarioData = scenario && SCENARIOS[scenario];
    return {
        score: scenarioData?.earth ?? Math.floor(Math.random() * 40) + 15,
        source: "mock",
    };
}

/**
 * Get mock orbit data
 * @param scenario - Optional scenario name for deterministic values
 */
export function getMockOrbit(scenario?: string): MockComponent {
    const scenarioData = scenario && SCENARIOS[scenario];
    return {
        score: scenarioData?.orbit ?? Math.floor(Math.random() * 35) + 10,
        source: "mock",
    };
}

/**
 * Get all mock components for a given scenario
 * @param scenario - Scenario name: 'normal' | 'high-solar' | 'high-earth' | 'high-orbit' | 'critical' | 'low' | 'moderate'
 */
export function getMockComponents(scenario: string = "normal"): MockScenario {
    return SCENARIOS[scenario] || SCENARIOS.normal;
}

/**
 * Get available scenario names
 */
export function getAvailableScenarios(): string[] {
    return Object.keys(SCENARIOS);
}
