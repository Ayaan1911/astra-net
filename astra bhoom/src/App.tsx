import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import WorldMap from './components/WorldMap';
import MapControls from './components/MapControls';
import RegionalRiskIndex from './components/RegionalRiskIndex';
import EnvironmentalMetrics from './components/EnvironmentalMetrics';
import AlertsFeed from './components/AlertsFeed';
import TimelineChart from './components/TimelineChart';
import Background3D from './components/Background3D';
import { HazardType } from './types';

const App: React.FC = () => {
  const [activeHazard, setActiveHazard] = useState<HazardType>("heatwave");
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    const updateTimestamp = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastUpdated(timeString);
    };

    updateTimestamp();
    const interval = setInterval(updateTimestamp, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen relative">
      <Background3D />
      <div className="relative z-10">
        <Header lastUpdated={lastUpdated} />
        
        <div className="px-8 py-6">
          {/* Map Controls */}
          <div className="mb-6">
            <MapControls activeHazard={activeHazard} onHazardChange={setActiveHazard} />
          </div>

          {/* Main Map Section - Centered and Floating Glass Card */}
          <div className="mb-8">
            <div 
              className="rounded-xl p-6 border shadow-2xl backdrop-blur-sm"
              style={{
                background: 'linear-gradient(135deg, rgba(22, 33, 58, 0.9) 0%, rgba(5, 7, 12, 0.95) 100%)',
                borderColor: 'rgba(96, 165, 250, 0.3)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 40px rgba(59, 130, 246, 0.2)',
              }}
            >
              <div className="h-[600px] w-full">
                <WorldMap activeHazard={activeHazard} />
              </div>
            </div>
          </div>

          {/* Bottom Section - Metrics and Alerts */}
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column */}
            <div className="col-span-8 space-y-6">
              <RegionalRiskIndex />
              <EnvironmentalMetrics />
            </div>

            {/* Right Column */}
            <div className="col-span-4 space-y-6">
              <AlertsFeed />
              <TimelineChart activeHazard={activeHazard} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
