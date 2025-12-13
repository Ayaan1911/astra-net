import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HeatmapPoint, HazardType } from '../types';
import { generateHeatmapPoints } from '../data/mockData';

interface IndiaMapProps {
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
    map.setView([22.5, 78.9], 5); // Center on India as specified
  }, [activeHazard, map]);
  
  return null;
};

const IndiaMap: React.FC<IndiaMapProps> = ({ activeHazard }) => {
  const heatmapPoints = useMemo(() => generateHeatmapPoints(activeHazard), [activeHazard]);
  const [indiaGeoJSON, setIndiaGeoJSON] = useState<any>(null);

  useEffect(() => {
    // Load complete India GeoJSON including Jammu & Kashmir and Ladakh
    // Using DataMeet India GeoJSON - complete country boundary with all states and UTs
    const sources = [
      'https://raw.githubusercontent.com/datameet/maps/master/Country/india_2019.geojson',
      'https://raw.githubusercontent.com/geohacker/india/master/state/india_telengana.geojson',
      'https://raw.githubusercontent.com/geohacker/india/master/Country/india.geojson'
    ];
    
    let sourceIndex = 0;
    const tryFetch = () => {
      fetch(sources[sourceIndex])
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch');
          return res.json();
        })
        .then(data => {
          // If it's a FeatureCollection with multiple features, combine them into one
          if (data.type === 'FeatureCollection' && data.features) {
            // Merge all features into a single MultiPolygon or keep as FeatureCollection
            setIndiaGeoJSON(data);
          } else {
            setIndiaGeoJSON(data);
          }
        })
        .catch(() => {
          sourceIndex++;
          if (sourceIndex < sources.length) {
            tryFetch();
          } else {
            // Final fallback: Use a complete India boundary including J&K and Ladakh
            setIndiaGeoJSON({
              type: "FeatureCollection",
              features: [{
                type: "Feature",
                properties: { name: "India" },
                geometry: {
                  type: "MultiPolygon",
                  coordinates: [
                    // Main India boundary including J&K and Ladakh in the north
                    [[
                      [68.0, 37.5], [75.0, 37.5], [80.0, 37.0], [85.0, 36.5], [90.0, 35.0],
                      [95.0, 33.0], [97.5, 30.0], [97.5, 28.0], [97.0, 26.0], [96.0, 24.0],
                      [95.0, 22.0], [94.0, 20.0], [93.0, 18.0], [92.0, 16.0], [91.0, 14.0],
                      [90.0, 12.0], [89.0, 10.0], [88.0, 8.5], [87.0, 7.5], [86.0, 7.0],
                      [85.0, 6.5], [84.0, 6.5], [83.0, 7.0], [82.0, 8.0], [81.0, 9.0],
                      [80.0, 10.0], [79.0, 11.0], [78.0, 12.0], [77.0, 13.0], [76.0, 14.0],
                      [75.0, 15.0], [74.0, 16.0], [73.0, 17.0], [72.0, 18.0], [71.0, 19.0],
                      [70.0, 20.0], [69.0, 21.0], [68.5, 22.0], [68.0, 23.0], [68.0, 24.0],
                      [68.0, 25.0], [68.0, 26.0], [68.0, 27.0], [68.0, 28.0], [68.0, 29.0],
                      [68.0, 30.0], [68.0, 31.0], [68.0, 32.0], [68.0, 33.0], [68.0, 34.0],
                      [68.0, 35.0], [68.0, 36.0], [68.0, 37.5]
                    ]]
                  ]
                }
              }]
            });
          }
        });
    };
    
    tryFetch();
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


  // Style function for India GeoJSON - applies consistent styling to all features
  const indiaStyle = (feature: any) => {
    return {
      fillColor: "#000000",
      fillOpacity: 0.8,
      color: "#1F2937",
      weight: 2,
    };
  };

  // Dark map tile layer (CartoDB Dark Matter)
  const darkTileLayer = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
  const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  return (
    <div className="relative w-full h-full bg-primary-bg">
      <MapContainer
        center={[22.5, 78.9]}
        zoom={5}
        style={{ height: '100%', width: '100%', backgroundColor: '#0B1020' }}
        zoomControl={true}
        scrollWheelZoom={false}
        className="leaflet-container-dark"
      >
        <TileLayer
          url={darkTileLayer}
          attribution={attribution}
        />
        <MapUpdater activeHazard={activeHazard} />
        
        {/* India GeoJSON boundary */}
        {indiaGeoJSON && (
          <GeoJSON
            data={indiaGeoJSON}
            style={indiaStyle}
          />
        )}
        
        {/* Heatmap circles */}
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
                  fillOpacity: point.intensity * 0.2,
                  weight: 0,
                }}
              />
              {/* Main heat circle */}
              <Circle
                center={[point.lat, point.lng]}
                radius={point.intensity * 50000}
                pathOptions={{
                  color: color,
                  fillColor: color,
                  fillOpacity: point.intensity * 0.6,
                  weight: 0,
                }}
              />
            </React.Fragment>
          );
        })}
      </MapContainer>
      
      <style>{`
        .leaflet-container {
          background-color: #0B1020 !important;
          font-family: 'Inter', 'SF Pro Display', 'Segoe UI', sans-serif;
        }
        .leaflet-container-dark .leaflet-tile-pane {
          filter: brightness(0.5) contrast(1.3);
        }
        .leaflet-control-zoom {
          border: 1px solid #1F2937 !important;
          background-color: #111827 !important;
          border-radius: 4px;
        }
        .leaflet-control-zoom a {
          background-color: #111827 !important;
          color: #E5E7EB !important;
          border-bottom: 1px solid #1F2937 !important;
        }
        .leaflet-control-zoom a:hover {
          background-color: #1F2937 !important;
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

export default IndiaMap;
