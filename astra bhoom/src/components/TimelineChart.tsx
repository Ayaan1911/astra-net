import React from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { HazardType } from '../types';
import { generateTimelineData } from '../data/mockData';

interface TimelineChartProps {
  activeHazard: HazardType;
}

const TimelineChart: React.FC<TimelineChartProps> = ({ activeHazard }) => {
  const data = generateTimelineData(activeHazard);

  const getLineColor = (type: HazardType): string => {
    switch (type) {
      case "flood":
        return "#22d3ee";
      case "heatwave":
        return "#fb923c";
      case "wildfire":
        return "#ef4444";
      case "cyclone":
        return "#a855f7";
      case "rainfall":
        return "#22c55e";
      default:
        return "#9ca3af";
    }
  };

  interface TooltipProps {
    active?: boolean;
    payload?: Array<{ value: number }>;
  }

  const CustomTooltip: React.FC<TooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div 
          className="border rounded-lg p-2 backdrop-blur-sm"
          style={{
            background: 'rgba(22, 33, 58, 0.95)',
            borderColor: 'rgba(34, 51, 90, 0.6)',
          }}
        >
          <p className="text-sm text-text-primary">{`Value: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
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
      <h2 className="text-lg font-medium text-text-primary mb-4">7-Day Hazard Trend</h2>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <XAxis
            dataKey="date"
            stroke="#9CA3AF"
            style={{ fontSize: '12px' }}
            tick={{ fill: '#9CA3AF' }}
          />
          <YAxis
            stroke="#9CA3AF"
            style={{ fontSize: '12px' }}
            tick={{ fill: '#9CA3AF' }}
            domain={[0, 10]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={getLineColor(activeHazard)}
            strokeWidth={2}
            dot={{ fill: getLineColor(activeHazard), r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimelineChart;

