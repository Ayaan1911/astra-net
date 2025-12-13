import React from 'react';
import { mockHazardData } from '../data/mockData';

const RegionalRiskIndex: React.FC = () => {
  const getRiskColor = (level: string): string => {
    switch (level) {
      case "High":
        return "bg-red-500";
      case "Medium":
        return "bg-orange-500";
      case "Low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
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
      <h2 className="text-lg font-medium text-text-primary mb-4">Regional Risk Index</h2>
      <div className="grid grid-cols-5 gap-4">
        {mockHazardData.map((data, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-text-primary">{data.state}</span>
              <span className="text-xs text-text-secondary">{data.value.toFixed(1)}</span>
            </div>
            <div className="w-full h-3 bg-primary-bg rounded-full overflow-hidden">
              <div
                className={`h-full ${getRiskColor(data.riskLevel)} transition-all duration-500`}
                style={{ width: `${(data.value / 10) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-text-secondary mt-1">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RegionalRiskIndex;

