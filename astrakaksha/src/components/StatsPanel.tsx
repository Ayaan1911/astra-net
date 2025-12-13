import React from 'react';
import { Stats } from '../types';

interface StatsPanelProps {
  stats: Stats;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  const statItems = [
    {
      label: 'Total Satellites',
      value: stats.totalSatellites,
      color: '#06b6d4',
    },
    {
      label: 'Debris Objects',
      value: stats.totalDebris,
      color: '#6b7280',
    },
    {
      label: 'Active Alerts',
      value: stats.activeAlerts,
      color: stats.activeAlerts > 3 ? '#ef4444' : '#f59e0b',
    },
    {
      label: 'Congestion Index',
      value: `${stats.congestionIndex}%`,
      color: stats.congestionIndex > 70 ? '#ef4444' : stats.congestionIndex > 40 ? '#f59e0b' : '#10b981',
    },
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
    }}>
      {statItems.map((item, idx) => (
        <div
          key={idx}
          style={{
            background: '#0F172A',
            borderRadius: '10px',
            border: '1px solid #1E293B',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: item.color,
            marginBottom: '8px',
          }}>
            {item.value}
          </div>
          <div style={{
            fontSize: '13px',
            color: '#94A3B8',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};

