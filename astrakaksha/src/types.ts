export interface Satellite {
  id: string;
  name: string;
  orbitType: 'LEO' | 'MEO' | 'GEO';
  angle: number;
  speed: number;
  isDebris: boolean;
  collisionRisk: 'low' | 'medium' | 'high' | 'critical';
  distance?: number;
  altitude: number;
  inclination: number;
  country: string;
  launchDate: string;
  mission: string;
  size: number;
  mass?: number;
  status: 'active' | 'inactive' | 'decaying';
  noradId?: string;
  velocity?: number;
  closeApproachTimestamp?: Date;
}

export interface Alert {
  id: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
  object1: string;
  object2: string;
  distance: number;
  riskLevel: string;
}

export interface Stats {
  totalSatellites: number;
  totalDebris: number;
  activeAlerts: number;
  congestionIndex: number;
}

