import React from 'react';
import { Alert } from '../types';

interface AlertFeedProps {
  alerts: Alert[];
}

export const AlertFeed: React.FC<AlertFeedProps> = ({ alerts }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#94A3B8';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div style={{
      background: '#0F172A',
      borderRadius: '10px',
      border: '1px solid #1E293B',
      padding: '20px',
      height: '400px',
      overflowY: 'auto',
    }}>
      <h3 style={{
        fontSize: '18px',
        fontWeight: '600',
        marginBottom: '16px',
        color: '#E5E7EB',
      }}>
        Real-Time Alerts
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {alerts.length === 0 ? (
          <div style={{ color: '#94A3B8', textAlign: 'center', padding: '20px' }}>
            No active alerts
          </div>
        ) : (
          alerts.map(alert => (
            <div
              key={alert.id}
              style={{
                padding: '14px',
                background: '#070A13',
                borderRadius: '8px',
                borderLeft: `4px solid ${getSeverityColor(alert.severity)}`,
                border: `1px solid ${getSeverityColor(alert.severity)}40`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                <span style={{
                  fontSize: '12px',
                  color: getSeverityColor(alert.severity),
                  fontWeight: '600',
                  textTransform: 'uppercase',
                }}>
                  {alert.riskLevel} RISK
                </span>
                <span style={{ fontSize: '11px', color: '#94A3B8' }}>
                  {formatTime(alert.timestamp)}
                </span>
              </div>
              <div style={{ fontSize: '14px', color: '#E5E7EB', marginBottom: '4px' }}>
                <strong>{alert.object1}</strong> ↔ <strong>{alert.object2}</strong>
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                Distance: <strong style={{ color: '#E5E7EB' }}>{alert.distance.toFixed(1)} km</strong>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

