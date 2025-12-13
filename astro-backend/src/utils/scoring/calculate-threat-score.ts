import { calculateSolarScore } from "./solarScore";
import { calculateEarthScore } from "./earthScore";
import { calculateOrbitScore } from "./orbitScore";

export function calculateUnifiedThreatScore({ solar, earth, orbit }: any) {
  const solarScore = calculateSolarScore(solar);
  const earthScore = calculateEarthScore(earth);
  const orbitScore = calculateOrbitScore(orbit);

  const uts = Math.round(
    0.5 * solarScore + 0.3 * earthScore + 0.2 * orbitScore
  );

  return {
    uts,
    breakdown: {
      solar: solarScore,
      earth: earthScore,
      orbit: orbitScore
    }
  };
}

export default calculateUnifiedThreatScore;
