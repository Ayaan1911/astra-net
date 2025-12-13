export function calculateSolarScore(solar: {
  kpIndex: number;
  xrayFlux: number;
  windSpeed: number;
}) {
  const kpScore = Math.min(solar.kpIndex * 10, 40);
  const xrayScore = Math.min(solar.xrayFlux * 5000, 30);
  const windScore = Math.min((solar.windSpeed / 800) * 30, 30);

  return Math.round(kpScore + xrayScore + windScore);
}
