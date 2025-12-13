// API Configuration
const API_BASE = 'http://localhost:4000';

// Helper for fetch with credentials
async function fetchWithAuth(url: string, options: RequestInit = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
}

// Auth API
export const authApi = {
    requestOtp: async (email: string) => {
        return fetchWithAuth(`${API_BASE}/api/v1/auth/request-otp`, {
            method: 'POST',
            body: JSON.stringify({ email }),
        });
    },

    verifyOtp: async (email: string, otp: string) => {
        return fetchWithAuth(`${API_BASE}/api/v1/auth/verify-otp`, {
            method: 'POST',
            body: JSON.stringify({ email, otp }),
        });
    },

    logout: async () => {
        return fetchWithAuth(`${API_BASE}/api/v1/auth/logout`, {
            method: 'POST',
        });
    },

    getMe: async () => {
        return fetchWithAuth(`${API_BASE}/api/v1/auth/me`);
    },
};

// Threat API - with real data integration
export const threatApi = {
    // Get unified threat score - computes from component scores
    getUnifiedScore: async () => {
        try {
            // Try to get data from backend
            const [solarData, earthData] = await Promise.all([
                threatApi.getSolarData().catch(() => ({ solarScore: 45 })),
                threatApi.getEarthHazards().catch(() => ({ earthScore: 38 })),
            ]);

            // Calculate unified threat score from components
            const solarScore = solarData.solarScore || 45;
            const earthScore = earthData.earthScore || 38;
            const orbitScore = 42; // Fallback for orbit until ingestion is done

            // Weighted average: Solar 40%, Earth 35%, Orbit 25%
            const uts = Math.round(solarScore * 0.4 + earthScore * 0.35 + orbitScore * 0.25);

            // Determine risk level
            let riskLevel = 'LOW';
            if (uts >= 80) riskLevel = 'CRITICAL';
            else if (uts >= 60) riskLevel = 'HIGH';
            else if (uts >= 40) riskLevel = 'ELEVATED';
            else if (uts >= 20) riskLevel = 'GUARDED';

            return {
                uts,
                score: uts,
                components: { solar: solarScore, earth: earthScore, orbit: orbitScore },
                riskLevel,
                timestamp: new Date().toISOString(),
                realData: !(solarData as any).demo,
            };
        } catch {
            return {
                uts: 45,
                score: 45,
                components: { solar: 45, earth: 38, orbit: 42 },
                riskLevel: 'ELEVATED',
                demo: true,
            };
        }
    },

    // Get solar data from NOAA/NASA
    getSolarData: async () => {
        try {
            const response = await fetch(`${API_BASE}/api/v1/solar`);
            if (!response.ok) throw new Error('Solar API failed');
            const result = await response.json();

            // Calculate solar score from data if not provided
            let solarScore = result.solarScore;
            if (!solarScore && result.kpIndex) {
                const kpScore = Math.min(result.kpIndex * 10, 40);
                const xrayScore = Math.min((result.xrayFlux || 0) * 5000, 30);
                const windScore = Math.min(((result.solarWind?.speed || 450) / 800) * 30, 30);
                solarScore = Math.round(kpScore + xrayScore + windScore);
            }

            return {
                kpIndex: result.kpIndex || 4.5,
                xrayFlux: result.xrayFlux || 2.3e-6,
                xrayMagnitude: result.xrayMagnitude || 'C2.3',
                solarWind: {
                    speed: result.solarWind?.speed || 450,
                    density: result.solarWind?.density || 5.2
                },
                flares: result.events || result.flares || [],
                cme: result.cme || [],
                solarScore: solarScore || 45,
                timestamp: result.timestamp,
                demo: false,
            };
        } catch {
            return {
                kpIndex: 4.5,
                xrayFlux: 2.3e-6,
                xrayMagnitude: 'C2.3',
                solarWind: { speed: 450, density: 5.2 },
                flares: [],
                cme: [],
                solarScore: 45,
                demo: true,
            };
        }
    },

    // Get earth hazard data
    getEarthHazards: async () => {
        try {
            const response = await fetch(`${API_BASE}/api/v1/earth`);
            if (!response.ok) throw new Error('Earth API failed');
            const result = await response.json();

            // Calculate earth score from hazard count
            const hazardCount = result.count || result.rows?.length || 0;
            const earthScore = Math.min(30 + hazardCount * 5, 85);

            return {
                count: hazardCount,
                hazards: result.rows || [],
                fires: result.fires || 0,
                floods: result.floods || 0,
                heatwaves: result.heatwaves || 0,
                earthScore,
                demo: false,
            };
        } catch {
            return {
                count: 7,
                hazards: [],
                fires: 124,
                floods: 3,
                heatwaves: 7,
                earthScore: 38,
                demo: true,
            };
        }
    },

    // Get orbit data
    getOrbitObjects: async () => {
        try {
            const response = await fetch(`${API_BASE}/api/v1/orbit`);
            if (!response.ok) throw new Error('Orbit API failed');
            const result = await response.json();

            return {
                satellites: result.satellites || 2847,
                debris: result.debris || 34291,
                objects: result.objects || [],
                orbitScore: result.orbitScore || 42,
                demo: false,
            };
        } catch {
            return {
                satellites: 2847,
                debris: 34291,
                objects: [],
                orbitScore: 42,
                demo: true,
            };
        }
    },
};

// Health check
export const healthApi = {
    check: async () => {
        try {
            const response = await fetch(`${API_BASE}/api/v1/health`);
            return response.ok;
        } catch {
            return false;
        }
    },
};
