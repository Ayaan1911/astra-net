import { HazardData, EnvironmentalMetric, Alert, TimelineDataPoint, HeatmapPoint, HazardType } from '../types';

export const mockHazardData: HazardData[] = [
  { state: "Odisha", riskLevel: "High", value: 8.5 },
  { state: "Assam", riskLevel: "High", value: 8.2 },
  { state: "West Bengal", riskLevel: "Medium", value: 6.8 },
  { state: "Gujarat", riskLevel: "Medium", value: 6.5 },
  { state: "Kerala", riskLevel: "Low", value: 4.2 },
];

export const mockEnvironmentalMetrics: EnvironmentalMetric[] = [
  { label: "Temperature Anomaly", value: "+2.3", unit: "°C", trend: "up" },
  { label: "Rainfall Deviation", value: "-15%", unit: "", trend: "down" },
  { label: "AQI", value: "142", unit: "", trend: "up" },
  { label: "Humidity", value: "68", unit: "%", trend: "stable" },
];

export const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "heatwave",
    title: "Heatwave warning issued for Odisha",
    timestamp: "2 hours ago",
    severity: "High",
  },
  {
    id: "2",
    type: "flood",
    title: "Flood risk rising in Assam",
    timestamp: "4 hours ago",
    severity: "High",
  },
  {
    id: "3",
    type: "cyclone",
    title: "Cyclone watch activated for West Bengal",
    timestamp: "6 hours ago",
    severity: "Medium",
  },
  {
    id: "4",
    type: "rainfall",
    title: "Heavy rainfall expected in Kerala",
    timestamp: "8 hours ago",
    severity: "Medium",
  },
  {
    id: "5",
    type: "wildfire",
    title: "Wildfire alert in Uttarakhand",
    timestamp: "12 hours ago",
    severity: "Low",
  },
];

export const generateTimelineData = (type: HazardType): TimelineDataPoint[] => {
  const days = 7;
  const data: TimelineDataPoint[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const value = Math.random() * 10 + (type === "flood" ? 5 : type === "heatwave" ? 6 : 4);
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: Math.round(value * 10) / 10,
    });
  }
  
  return data;
};

export const generateHeatmapPoints = (type: HazardType): HeatmapPoint[] => {
  const points: HeatmapPoint[] = [];
  
  const stateCoordinates: Record<string, { lat: number; lng: number }> = {
    "Odisha": { lat: 20.9517, lng: 85.0985 },
    "Assam": { lat: 26.2006, lng: 92.9376 },
    "West Bengal": { lat: 22.9868, lng: 87.8550 },
    "Gujarat": { lat: 23.0225, lng: 72.5714 },
    "Kerala": { lat: 10.8505, lng: 76.2711 },
    "Maharashtra": { lat: 19.7515, lng: 75.7139 },
    "Tamil Nadu": { lat: 11.1271, lng: 78.6569 },
    "Bihar": { lat: 25.0961, lng: 85.3131 },
    "Uttar Pradesh": { lat: 26.8467, lng: 80.9462 },
    "Rajasthan": { lat: 27.0238, lng: 74.2179 },
  };
  
  Object.entries(stateCoordinates).forEach(([state, coords]) => {
    const intensity = Math.random() * 0.8 + 0.2;
    points.push({
      lat: coords.lat,
      lng: coords.lng,
      intensity,
      type,
    });
  });
  
  return points;
};

