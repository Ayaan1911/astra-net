import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Circle, useMap, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HeatmapPoint, HazardType } from '../types';
import { generateHeatmapPoints } from '../data/mockData';

interface WorldMapProps {
  activeHazard: HazardType;
}

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component to update map view when hazard changes
const MapUpdater: React.FC<{ activeHazard: HazardType }> = ({ activeHazard }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView([22.5, 78.9], 5); // Center on India, default zoom
  }, [activeHazard, map]);
  
  return null;
};

const WorldMap: React.FC<WorldMapProps> = ({ activeHazard }) => {
  const heatmapPoints = useMemo(() => generateHeatmapPoints(activeHazard), [activeHazard]);
  const [indiaGeoJSON, setIndiaGeoJSON] = useState<any>(null);

  useEffect(() => {
    // Load India GeoJSON for boundary overlay
    fetch('https://raw.githubusercontent.com/datameet/maps/master/Country/india_2019.geojson')
      .then(res => res.json())
      .then(data => {
        setIndiaGeoJSON(data);
      })
      .catch(() => {
        // Fallback if fetch fails
        setIndiaGeoJSON(null);
      });
  }, []);

  const getHazardColor = (type: HazardType): string => {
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

  // Style for India boundary - bright blue stroke
  const indiaStyle = (feature: any) => {
    return {
      fillColor: "#3b82f6",
      fillOpacity: 0.15,
      color: "#60a5fa",
      weight: 3,
      opacity: 0.9,
    };
  };

  // Dark map tile layer (CartoDB Dark Matter)
  const darkTileLayer = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
  const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  return (
    <div className="relative w-full h-full bg-[#05070C] rounded-xl overflow-hidden" style={{
      boxShadow: '0 0 40px rgba(59, 130, 246, 0.3), 0 8px 32px rgba(0, 0, 0, 0.5)',
      border: '1px solid rgba(96, 165, 250, 0.4)',
    }}>
      {/* Spotlight glow effect centered on India */}
      <div 
        className="absolute inset-0 pointer-events-none z-[1000]"
        style={{
          background: 'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.05) 30%, transparent 60%)',
        }}
      />
      
      <MapContainer
        center={[22.5, 78.9]}
        zoom={5}
        minZoom={3}
        maxZoom={10}
        style={{ height: '100%', width: '100%', backgroundColor: '#05070C' }}
        zoomControl={true}
        scrollWheelZoom={true}
        className="leaflet-container-dark"
      >
        <TileLayer
          url={darkTileLayer}
          attribution={attribution}
        />
        <MapUpdater activeHazard={activeHazard} />
        
        {/* India boundary overlay - bright blue stroke */}
        {indiaGeoJSON && (
          <GeoJSON
            data={indiaGeoJSON}
            style={indiaStyle}
          />
        )}
        
        {/* Spotlight circle centered on India */}
        <Circle
          center={[22.5, 78.9]}
          radius={1500000}
          pathOptions={{
            color: '#60a5fa',
            fillColor: '#3b82f6',
            fillOpacity: 0.08,
            weight: 2,
            opacity: 0.6,
          }}
        />
        
        {/* Heatmap circles - India only */}
        {heatmapPoints.map((point, index) => {
          const color = getHazardColor(activeHazard);
          return (
            <React.Fragment key={index}>
              {/* Outer glow circle */}
              <Circle
                center={[point.lat, point.lng]}
                radius={point.intensity * 80000}
                pathOptions={{
                  color: color,
                  fillColor: color,
                  fillOpacity: point.intensity * 0.25,
                  weight: 0,
                }}
              />
              {/* Main heat circle with pulse effect */}
              <Circle
                center={[point.lat, point.lng]}
                radius={point.intensity * 50000}
                pathOptions={{
                  color: color,
                  fillColor: color,
                  fillOpacity: point.intensity * 0.7,
                  weight: 1,
                  opacity: 0.8,
                }}
              />
            </React.Fragment>
          );
        })}
      </MapContainer>
      
      <style>{`
        .leaflet-container {
          background-color: #05070C !important;
          font-family: 'Inter', 'SF Pro Display', 'Segoe UI', sans-serif;
        }
        .leaflet-container-dark .leaflet-tile-pane {
          filter: brightness(0.7) contrast(1.1);
        }
        .leaflet-control-zoom {
          border: 1px solid rgba(96, 165, 250, 0.3) !important;
          background-color: #16213A !important;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4), 0 0 8px rgba(96, 165, 250, 0.2) !important;
        }
        .leaflet-control-zoom a {
          background-color: #16213A !important;
          color: #E5E7EB !important;
          border-bottom: 1px solid rgba(96, 165, 250, 0.2) !important;
        }
        .leaflet-control-zoom a:hover {
          background-color: #22335A !important;
          color: #60a5fa !important;
        }
        .leaflet-control-zoom-in,
        .leaflet-control-zoom-out {
          font-size: 18px;
          line-height: 26px;
        }
      `}</style>
    </div>
  );
};

export default WorldMap;
