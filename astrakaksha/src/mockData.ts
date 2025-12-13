import { Satellite, Alert, Stats } from './types';

const countries = ['USA', 'China', 'Russia', 'India', 'Japan', 'ESA', 'UK', 'Canada'];
const missions = [
  'Earth Observation', 'Communication', 'Navigation', 'Weather Monitoring',
  'Scientific Research', 'Military', 'Technology Demonstration', 'Remote Sensing'
];
const debrisTypes = ['Rocket Body', 'Payload Fragment', 'Mission Debris', 'Collision Fragment'];

const getOrbitAltitude = (orbitType: 'LEO' | 'MEO' | 'GEO'): number => {
  switch (orbitType) {
    case 'LEO': return 200 + Math.random() * 1000;
    case 'MEO': return 2000 + Math.random() * 20000;
    case 'GEO': return 35786;
    default: return 500;
  }
};

const getInclination = (orbitType: 'LEO' | 'MEO' | 'GEO'): number => {
  switch (orbitType) {
    case 'LEO': return 50 + Math.random() * 50;
    case 'MEO': return 55 + Math.random() * 5;
    case 'GEO': return 0.1 + Math.random() * 0.5;
    default: return 50;
  }
};

const calculateVelocity = (altitude: number): number => {
  const G = 6.67430e-11;
  const M = 5.972e24;
  const R = 6371000;
  const r = R + altitude * 1000;
  const v = Math.sqrt((G * M) / r);
  return v / 1000;
};

const getCloseApproachTimestamp = (hasRisk: boolean): Date | undefined => {
  if (!hasRisk) return undefined;
  const now = new Date();
  const hoursAhead = 1 + Math.random() * 48;
  return new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
};

export const generateSatellites = (): Satellite[] => {
  const satellites: Satellite[] = [];
  const baseDate = new Date('2020-01-01');
  
  // LEO satellites
  const leoNames = ['ISS', 'Hubble', 'Tiangong', 'Starlink-1', 'OneWeb-2', 'Iridium-5', 'NOAA-19', 'Landsat-9'];
  for (let i = 0; i < 8; i++) {
    const launchDate = new Date(baseDate);
    launchDate.setMonth(launchDate.getMonth() + Math.floor(Math.random() * 48));
    const altitude = getOrbitAltitude('LEO');
    const hasRisk = i % 3 === 0;
    const collisionRisk = hasRisk ? (i === 0 ? 'critical' : 'high') : (i % 3 === 1 ? 'medium' : 'low');
    satellites.push({
      id: `sat-leo-${i}`,
      name: leoNames[i] || `Satellite LEO-${i + 1}`,
      orbitType: 'LEO',
      angle: (i / 8) * Math.PI * 2,
      speed: 0.002,
      isDebris: false,
      collisionRisk: collisionRisk as 'low' | 'medium' | 'high' | 'critical',
      distance: hasRisk ? 50 + Math.random() * 20 : undefined,
      altitude: altitude,
      inclination: getInclination('LEO'),
      country: countries[i % countries.length],
      launchDate: launchDate.toISOString().split('T')[0],
      mission: missions[i % missions.length],
      size: 2 + Math.random() * 8,
      mass: 500 + Math.random() * 5000,
      status: Math.random() > 0.2 ? 'active' : 'inactive',
      noradId: `NORAD-${20000 + i}`,
      velocity: calculateVelocity(altitude),
      closeApproachTimestamp: getCloseApproachTimestamp(hasRisk),
    });
  }
  
  // MEO satellites
  const meoNames = ['GPS-III-1', 'GLONASS-M', 'Galileo-1', 'BeiDou-2', 'NavIC-1', 'QZSS-1'];
  for (let i = 0; i < 6; i++) {
    const launchDate = new Date(baseDate);
    launchDate.setMonth(launchDate.getMonth() + Math.floor(Math.random() * 60));
    const altitude = getOrbitAltitude('MEO');
    const hasRisk = i % 4 === 0;
    satellites.push({
      id: `sat-meo-${i}`,
      name: meoNames[i] || `Satellite MEO-${i + 1}`,
      orbitType: 'MEO',
      angle: (i / 6) * Math.PI * 2 + Math.PI / 3,
      speed: 0.0015,
      isDebris: false,
      collisionRisk: hasRisk ? 'high' : (i % 4 === 1 ? 'medium' : 'low'),
      distance: hasRisk ? 80 + Math.random() * 30 : undefined,
      altitude: altitude,
      inclination: getInclination('MEO'),
      country: countries[i % countries.length],
      launchDate: launchDate.toISOString().split('T')[0],
      mission: missions[(i + 2) % missions.length],
      size: 3 + Math.random() * 5,
      mass: 1000 + Math.random() * 2000,
      status: 'active',
      noradId: `NORAD-${30000 + i}`,
      velocity: calculateVelocity(altitude),
      closeApproachTimestamp: getCloseApproachTimestamp(hasRisk),
    });
  }
  
  // GEO satellites
  const geoNames = ['Intelsat-35', 'SES-12', 'Eutelsat-172B', 'Yamal-401'];
  for (let i = 0; i < 4; i++) {
    const launchDate = new Date(baseDate);
    launchDate.setMonth(launchDate.getMonth() + Math.floor(Math.random() * 72));
    const altitude = getOrbitAltitude('GEO');
    satellites.push({
      id: `sat-geo-${i}`,
      name: geoNames[i] || `Satellite GEO-${i + 1}`,
      orbitType: 'GEO',
      angle: (i / 4) * Math.PI * 2,
      speed: 0.001,
      isDebris: false,
      collisionRisk: 'low',
      altitude: altitude,
      inclination: getInclination('GEO'),
      country: countries[i % countries.length],
      launchDate: launchDate.toISOString().split('T')[0],
      mission: missions[(i + 4) % missions.length],
      size: 5 + Math.random() * 10,
      mass: 2000 + Math.random() * 5000,
      status: 'active',
      noradId: `NORAD-${40000 + i}`,
      velocity: calculateVelocity(altitude),
      closeApproachTimestamp: undefined,
    });
  }
  
  // Debris objects
  for (let i = 0; i < 12; i++) {
    const orbitType = i < 6 ? 'LEO' : i < 9 ? 'MEO' : 'GEO';
    const launchDate = new Date(baseDate);
    launchDate.setMonth(launchDate.getMonth() - Math.floor(Math.random() * 120));
    const altitude = getOrbitAltitude(orbitType);
    const hasRisk = i % 5 === 0;
    satellites.push({
      id: `debris-${i}`,
      name: `${debrisTypes[i % debrisTypes.length]}-${i + 1}`,
      orbitType: orbitType,
      angle: (i / 12) * Math.PI * 2 + Math.PI / 6,
      speed: 0.0022,
      isDebris: true,
      collisionRisk: hasRisk ? 'high' : (i % 5 === 1 ? 'medium' : 'low'),
      distance: hasRisk ? 45 + Math.random() * 25 : undefined,
      altitude: altitude,
      inclination: getInclination(orbitType),
      country: countries[Math.floor(Math.random() * countries.length)],
      launchDate: launchDate.toISOString().split('T')[0],
      mission: 'Debris',
      size: 0.1 + Math.random() * 2,
      status: 'decaying',
      velocity: calculateVelocity(altitude),
      closeApproachTimestamp: getCloseApproachTimestamp(hasRisk),
    });
  }
  
  return satellites;
};

export const generateAlerts = (satellites: Satellite[]): Alert[] => {
  const alerts: Alert[] = [];
  const highRisk = satellites.filter(s => s.collisionRisk === 'high' && s.distance);
  
  highRisk.forEach((sat, idx) => {
    if (idx < 5) {
      alerts.push({
        id: `alert-${idx}`,
        timestamp: new Date(Date.now() - idx * 30000),
        severity: sat.collisionRisk,
        object1: sat.name,
        object2: `Object-${Math.floor(Math.random() * 20) + 1}`,
        distance: sat.distance || 0,
        riskLevel: sat.collisionRisk.toUpperCase(),
      });
    }
  });
  
  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export const calculateStats = (satellites: Satellite[], alerts: Alert[]): Stats => {
  return {
    totalSatellites: satellites.filter(s => !s.isDebris).length,
    totalDebris: satellites.filter(s => s.isDebris).length,
    activeAlerts: alerts.length,
    congestionIndex: Math.round((satellites.length / 50) * 100),
  };
};

