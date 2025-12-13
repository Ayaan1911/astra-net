import React, { useState, useEffect } from 'react';
import { OrbitVisualization } from './components/OrbitVisualization';
import { AlertFeed } from './components/AlertFeed';
import { StatsPanel } from './components/StatsPanel';
import { ObjectInfoPanel } from './components/ObjectInfoPanel';
import { ObjectList } from './components/ObjectList';
import { Satellite, Alert, Stats } from './types';
import { generateSatellites, generateAlerts, calculateStats } from './mockData';

const App: React.FC = () => {
  const [satellites, setSatellites] = useState<Satellite[]>(generateSatellites());
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<Stats>(calculateStats(satellites, []));
  const [selectedObject, setSelectedObject] = useState<Satellite | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const newAlerts = generateAlerts(satellites);
      setAlerts(newAlerts);
      setStats(calculateStats(satellites, newAlerts));
    }, 5000);

    return () => clearInterval(interval);
  }, [satellites]);

  const handleSatelliteUpdate = (updated: Satellite[]) => {
    setSatellites(updated);
  };

  const handleObjectSelect = (object: Satellite) => {
    setSelectedObject(object);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#070A13',
      padding: '40px 20px',
      position: 'relative',
    }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            radial-gradient(circle at 20% 30%, rgba(59, 130, 246, 0.03) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(139, 92, 246, 0.03) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(236, 72, 153, 0.02) 0%, transparent 50%)
          `,
          pointerEvents: 'none',
        }}
      />
      
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <header style={{
          textAlign: 'center',
          marginBottom: '40px',
        }}>
          <h1 style={{
            fontFamily: 'Century Gothic, sans-serif',
            fontSize: '48px',
            fontWeight: '400',
            letterSpacing: '8px',
            color: '#E5E7EB',
            textTransform: 'uppercase',
            margin: 0,
          }}>
            ASTRA KAKSHA
          </h1>
        </header>

        <div style={{ marginBottom: '32px' }}>
          <StatsPanel stats={stats} />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.5fr 1fr 1fr',
          gap: '24px',
          marginBottom: '32px',
        }}>
          <OrbitVisualization
            satellites={satellites}
            onUpdate={handleSatelliteUpdate}
            onSelect={handleObjectSelect}
          />
          <AlertFeed alerts={alerts} />
          <ObjectList objects={satellites} onSelect={handleObjectSelect} />
        </div>
      </div>

      {selectedObject && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              zIndex: 999,
            }}
            onClick={() => setSelectedObject(null)}
          />
          <ObjectInfoPanel
            object={selectedObject}
            onClose={() => setSelectedObject(null)}
          />
        </>
      )}
    </div>
  );
};

export default App;

