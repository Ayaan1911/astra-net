export type RiskLevel = "Low" | "Medium" | "High";

export interface HazardData {
  state: string;
  riskLevel: RiskLevel;
  value: number;
}

export interface EnvironmentalMetric {
  label: string;
  value: string;
  unit: string;
  trend?: "up" | "down" | "stable";
}

export interface Alert {
  id: string;
  type: "flood" | "heatwave" | "wildfire" | "cyclone" | "rainfall";
  title: string;
  timestamp: string;
  severity: RiskLevel;
}

export interface TimelineDataPoint {
  date: string;
  value: number;
}

export type HazardType = "flood" | "heatwave" | "wildfire" | "cyclone" | "rainfall";

export interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number;
  type: HazardType;
}

