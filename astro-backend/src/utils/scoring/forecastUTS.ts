export function forecastUTS(history: number[]): {
  next6: number;
  next12: number;
  next24: number;
} {
  // If history is missing or too small, fallback safely
  if (!history || history.length < 3) {
    const last = history?.[history.length - 1] ?? 50;

    return {
      next6: last,
      next12: last,
      next24: last
    };
  }

  const len = history.length;

  const last = history[len - 1];
  const older = history[len - 3];

  // Trend slope across last 2 measurements
  const slope = (last - older) / 2;

  return {
    next6: clamp(last + slope * 1),
    next12: clamp(last + slope * 2),
    next24: clamp(last + slope * 3)
  };
}

// Helper to keep values inside 0–100
function clamp(value: number): number {
  const rounded = Math.round(value);
  if (rounded < 0) return 0;
  if (rounded > 100) return 100;
  return rounded;
}
