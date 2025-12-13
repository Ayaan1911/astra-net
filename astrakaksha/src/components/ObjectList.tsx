import React from 'react';
import { Satellite } from '../types';

interface ObjectListProps {
  objects: Satellite[];
  onSelect: (object: Satellite) => void;
}

export const ObjectList: React.FC<ObjectListProps> = ({ objects, onSelect }) => {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#94A3B8';
    }
  };

  const satellites = objects.filter(o => !o.isDebris);
  const debris = objects.filter(o => o.isDebris);

  return (
    <div style={{
      background: '#0F172A',
      borderRadius: '10px',
      border: '1px solid #1E293B',
      padding: '20px',
      height: '600px',
      overflowY: 'auto',
    }}>
      <h3 style={{
        fontSize: '18px',
        fontWeight: '600',
        marginBottom: '20px',
        color: '#E5E7EB',
      }}>
        Tracked Objects
      </h3>

      <div style={{ marginBottom: '24px' }}>
        <div style={{
          fontSize: '14px',
          color: '#94A3B8',
          marginBottom: '12px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          Satellites ({satellites.length})
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {satellites.map(sat => (
            <div
              key={sat.id}
              onClick={() => onSelect(sat)}
              style={{
                padding: '12px',
                background: '#070A13',
                borderRadius: '8px',
                border: '1px solid #1E293B',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#1E293B';
                e.currentTarget.style.borderColor = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#070A13';
                e.currentTarget.style.borderColor = '#1E293B';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '6px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#E5E7EB' }}>
                  {sat.name}
                </div>
                <div style={{
                  fontSize: '10px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: `${getRiskColor(sat.collisionRisk)}40`,
                  color: getRiskColor(sat.collisionRisk),
                  fontWeight: '600',
                  textTransform: 'uppercase',
                }}>
                  {sat.collisionRisk}
                </div>
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '4px' }}>
                {sat.orbitType} • {sat.altitude.toFixed(0)} km • {sat.country}
              </div>
              {sat.distance && (
                <div style={{ fontSize: '11px', color: getRiskColor(sat.collisionRisk) }}>
                  ⚠ Nearest: {sat.distance.toFixed(1)} km
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{
          fontSize: '14px',
          color: '#94A3B8',
          marginBottom: '12px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          Debris ({debris.length})
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {debris.map(deb => (
            <div
              key={deb.id}
              onClick={() => onSelect(deb)}
              style={{
                padding: '12px',
                background: '#070A13',
                borderRadius: '8px',
                border: '1px solid #1E293B',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#1E293B';
                e.currentTarget.style.borderColor = '#6b7280';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#070A13';
                e.currentTarget.style.borderColor = '#1E293B';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '6px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#E5E7EB' }}>
                  {deb.name}
                </div>
                <div style={{
                  fontSize: '10px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: `${getRiskColor(deb.collisionRisk)}40`,
                  color: getRiskColor(deb.collisionRisk),
                  fontWeight: '600',
                  textTransform: 'uppercase',
                }}>
                  {deb.collisionRisk}
                </div>
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '4px' }}>
                {deb.orbitType} • {deb.altitude.toFixed(0)} km • {deb.size.toFixed(2)} m
              </div>
              {deb.distance && (
                <div style={{ fontSize: '11px', color: getRiskColor(deb.collisionRisk) }}>
                  ⚠ Nearest: {deb.distance.toFixed(1)} km
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

