import React from 'react';
import { mockAlerts } from '../data/mockData';

const AlertsFeed: React.FC = () => {
  const getAlertColor = (type: string): string => {
    switch (type) {
      case "flood":
        return "text-cyan-400";
      case "heatwave":
        return "text-orange-400";
      case "wildfire":
        return "text-red-400";
      case "cyclone":
        return "text-purple-400";
      case "rainfall":
        return "text-green-400";
      default:
        return "text-text-secondary";
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case "High":
        return "bg-red-500/20 text-red-400 border-red-500/40";
      case "Medium":
        return "bg-orange-500/20 text-orange-400 border-orange-500/40";
      case "Low":
        return "bg-green-500/20 text-green-400 border-green-500/40";
      default:
        return "bg-secondary-bg text-text-secondary border-border-color";
    }
  };

  return (
    <div 
      className="rounded-xl p-6 border shadow-lg backdrop-blur-sm"
      style={{
        background: 'linear-gradient(135deg, rgba(22, 33, 58, 0.85) 0%, rgba(17, 26, 46, 0.9) 100%)',
        borderColor: 'rgba(34, 51, 90, 0.6)',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
      }}
    >
      <h2 className="text-lg font-medium text-text-primary mb-4">Alerts & Advisories</h2>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {mockAlerts.map((alert) => (
          <div
            key={alert.id}
            className="p-3 rounded-lg border border-border-color hover:border-opacity-60 transition-all"
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <span className={`text-xs font-medium ${getAlertColor(alert.type)}`}>
                {alert.type.toUpperCase()}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded border ${getSeverityColor(alert.severity)}`}
              >
                {alert.severity}
              </span>
            </div>
            <p className="text-sm text-text-primary mb-1">{alert.title}</p>
            <p className="text-xs text-text-secondary">{alert.timestamp}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertsFeed;

