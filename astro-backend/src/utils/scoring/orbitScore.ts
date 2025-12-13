export function calculateOrbitScore(orbit: {
  debrisCount: number;
  conjunctionEvents: number;
  satelliteCount: number;
}) {
  const debrisScore = Math.min(orbit.debrisCount / 500, 50);
  const conjunctionScore = Math.min(orbit.conjunctionEvents * 20, 40);
  const satScore = Math.min(orbit.satelliteCount / 300, 10);

  return Math.round(debrisScore + conjunctionScore + satScore);
}
