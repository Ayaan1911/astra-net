export function calculateEarthScore(earth: {
  fireCount: number;
  floodZones: number;
  heatAnomalies: number;
}) {
  const fireScore = Math.min(earth.fireCount * 0.5, 40);
  const floodScore = Math.min(earth.floodZones * 10, 30);
  const heatScore = Math.min(earth.heatAnomalies * 8, 30);

  return Math.round(fireScore + floodScore + heatScore);
}
