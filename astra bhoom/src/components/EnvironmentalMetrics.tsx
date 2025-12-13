import React from 'react';
import { mockEnvironmentalMetrics } from '../data/mockData';

const EnvironmentalMetrics: React.FC = () => {
  const getTrendIcon = (trend?: string): string => {
    switch (trend) {
      case "up":
        return "↑";
      case "down":
        return "↓";
      default:
        return "→";
    }
  };

  const getTrendColor = (trend?: string): string => {
    switch (trend) {
      case "up":
        return "text-red-400";
      case "down":
        return "text-blue-400";
      default:
        return "text-text-secondary";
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
      <h2 className="text-lg font-medium text-text-primary mb-4">Live Environmental Metrics</h2>
      <div className="grid grid-cols-2 gap-4">
        {mockEnvironmentalMetrics.map((metric, index) => (
          <div key={index} className="space-y-1">
            <div className="text-xs text-text-secondary">{metric.label}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-medium text-text-primary">
                {metric.value}
              </span>
              <span className="text-sm text-text-secondary">{metric.unit}</span>
              {metric.trend && (
                <span className={`text-sm ${getTrendColor(metric.trend)}`}>
                  {getTrendIcon(metric.trend)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EnvironmentalMetrics;

