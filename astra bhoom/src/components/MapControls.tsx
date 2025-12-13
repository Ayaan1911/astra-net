import React from 'react';
import { HazardType } from '../types';

interface MapControlsProps {
  activeHazard: HazardType;
  onHazardChange: (hazard: HazardType) => void;
}

const MapControls: React.FC<MapControlsProps> = ({ activeHazard, onHazardChange }) => {
  const hazards: { type: HazardType; label: string }[] = [
    { type: "flood", label: "Flood" },
    { type: "heatwave", label: "Heatwave" },
    { type: "wildfire", label: "Wildfire" },
    { type: "cyclone", label: "Cyclone" },
    { type: "rainfall", label: "Rainfall" },
  ];

  return (
    <div className="flex gap-2 mb-4">
      {hazards.map((hazard) => (
        <button
          key={hazard.type}
          onClick={() => onHazardChange(hazard.type)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeHazard === hazard.type
              ? getActiveButtonStyle(hazard.type)
              : "bg-card-bg text-text-secondary border border-border-color hover:border-opacity-60"
          }`}
        >
          {hazard.label}
        </button>
      ))}
    </div>
  );
};

const getActiveButtonStyle = (type: HazardType): string => {
  switch (type) {
    case "flood":
      return "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40";
    case "heatwave":
      return "bg-orange-500/20 text-orange-400 border border-orange-500/40";
    case "wildfire":
      return "bg-red-500/20 text-red-400 border border-red-500/40";
    case "cyclone":
      return "bg-purple-500/20 text-purple-400 border border-purple-500/40";
    case "rainfall":
      return "bg-green-500/20 text-green-400 border border-green-500/40";
    default:
      return "bg-card-bg text-text-primary border border-border-color";
  }
};

export default MapControls;

