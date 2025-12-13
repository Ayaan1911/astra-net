import { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Satellite } from '../types';

interface OrbitVisualizationProps {
  satellites: Satellite[];
  onUpdate: (updated: Satellite[]) => void;
  onSelect?: (satellite: Satellite) => void;
  onSelectSatellite?: (satellite: Satellite) => void;
}

interface TooltipProps {
  satellite: Satellite;
  radius: number;
  visible: boolean;
}

const Tooltip: React.FC<TooltipProps> = ({ satellite, radius, visible }) => {
  const positionRef = useRef<THREE.Vector3>(new THREE.Vector3());

  useFrame(() => {
    positionRef.current.set(
      Math.cos(satellite.angle) * radius,
      0.2,
      Math.sin(satellite.angle) * radius
    );
  });

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'medium': return '#fbbf24';
      case 'low': return '#10b981';
      default: return '#94A3B8';
    }
  };

  const formatTimestamp = (date?: Date) => {
    if (!date) return 'N/A';
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) return `in ${hours}h ${minutes}m`;
    return `in ${minutes}m`;
  };

  if (!visible) return null;

  return (
    <Html
      position={positionRef.current}
      center
      distanceFactor={10}
      style={{
        pointerEvents: 'none',
        transition: 'opacity 150ms ease-in-out',
        opacity: visible ? 1 : 0,
      }}
      transform
    >
      <div
        className="px-4 py-3 rounded-lg backdrop-blur-md border shadow-lg"
        style={{
          background: 'rgba(15, 23, 42, 0.85)',
          borderColor: '#33CCFF',
          borderWidth: '1px',
          boxShadow: '0 10px 25px -5px rgba(51, 204, 255, 0.3), 0 0 20px rgba(51, 204, 255, 0.2)',
          minWidth: '240px',
          color: '#E5E7EB',
          fontFamily: 'Century Gothic, sans-serif',
          transform: 'translateY(-100%)',
          marginBottom: '8px',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold text-base" style={{ color: '#33CCFF' }}>
            {satellite.name}
          </div>
          <div
            className="px-2 py-1 rounded text-xs font-bold uppercase"
            style={{
              backgroundColor: `${getRiskColor(satellite.collisionRisk)}40`,
              color: getRiskColor(satellite.collisionRisk),
            }}
          >
            {satellite.collisionRisk}
          </div>
        </div>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span style={{ color: '#94A3B8' }}>NORAD ID:</span>
            <span style={{ color: '#E5E7EB' }}>{satellite.noradId || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: '#94A3B8' }}>Altitude:</span>
            <span style={{ color: '#E5E7EB' }}>{satellite.altitude.toFixed(0)} km</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: '#94A3B8' }}>Velocity:</span>
            <span style={{ color: '#E5E7EB' }}>
              {satellite.velocity ? `${satellite.velocity.toFixed(2)} km/s` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: '#94A3B8' }}>Close Approach:</span>
            <span style={{ color: '#E5E7EB' }}>
              {formatTimestamp(satellite.closeApproachTimestamp)}
            </span>
          </div>
        </div>
      </div>
    </Html>
  );
};

const Earth = () => {
  return (
    <mesh>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color="#1a1a2e"
        roughness={0.9}
        metalness={0.1}
      />
    </mesh>
  );
};

const OrbitRing = ({ radius, color }: { radius: number; color: string }) => {
  const geometry = useMemo(() => {
    return new THREE.RingGeometry(radius - 0.02, radius + 0.02, 64);
  }, [radius]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshBasicMaterial color={color} opacity={0.3} transparent side={THREE.DoubleSide} />
    </mesh>
  );
};

const SatelliteObject = ({
  satellite,
  radius,
  onSelect,
  onHover,
  isHovered,
}: {
  satellite: Satellite;
  radius: number;
  onSelect?: (satellite: Satellite) => void;
  onHover?: (satellite: Satellite | null) => void;
  isHovered: boolean;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRingRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const x = Math.cos(satellite.angle) * radius;
      const z = Math.sin(satellite.angle) * radius;
      groupRef.current.position.set(x, 0, z);
    }

    if (meshRef.current) {
      if (isHovered) {
        const scale = 1.3 + Math.sin(state.clock.elapsedTime * 5) * 0.1;
        meshRef.current.scale.set(scale, scale, scale);
        
        if (glowRingRef.current) {
          const pulse = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.3;
          glowRingRef.current.scale.set(pulse, pulse, pulse);
          const material = glowRingRef.current.material as THREE.MeshBasicMaterial;
          material.opacity = 0.4 + Math.sin(state.clock.elapsedTime * 8) * 0.2;
        }
      } else {
        meshRef.current.scale.set(1, 1, 1);
        if (glowRingRef.current) {
          glowRingRef.current.scale.set(1, 1, 1);
          const material = glowRingRef.current.material as THREE.MeshBasicMaterial;
          material.opacity = 0;
        }
      }
    }
  });

  const getColor = () => {
    if (satellite.collisionRisk === 'critical' || satellite.collisionRisk === 'high') return '#ef4444';
    if (satellite.collisionRisk === 'medium') return '#f59e0b';
    if (satellite.isDebris) return '#6b7280';
    return isHovered ? '#33CCFF' : '#06b6d4';
  };

  const baseColor = satellite.isDebris ? '#6b7280' : '#06b6d4';
  const hoverColor = '#33CCFF';
  const currentColor = isHovered ? hoverColor : baseColor;

  return (
    <group ref={groupRef}>
      {isHovered && (
        <mesh ref={glowRingRef}>
          <ringGeometry args={[0.08, 0.12, 32]} />
          <meshBasicMaterial
            color={hoverColor}
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          if (onSelect) onSelect(satellite);
          if (onHover) onHover(null);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          if (onHover) onHover(satellite);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'default';
          if (onHover) onHover(null);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
        }}
      >
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial
          color={currentColor}
          emissive={isHovered ? hoverColor : (satellite.collisionRisk === 'high' || satellite.collisionRisk === 'critical' ? '#ef4444' : '#000000')}
          emissiveIntensity={isHovered ? 0.8 : (satellite.collisionRisk === 'high' || satellite.collisionRisk === 'critical' ? 0.5 : 0)}
        />
      </mesh>
    </group>
  );
};


const Scene = ({
  satellites,
  onUpdate,
  onSelect,
  onHover,
  hoveredSatellite,
}: {
  satellites: Satellite[];
  onUpdate: (updated: Satellite[]) => void;
  onSelect?: (satellite: Satellite) => void;
  onHover?: (satellite: Satellite | null) => void;
  hoveredSatellite: Satellite | null;
}) => {
  useFrame(() => {
    const updated = satellites.map(sat => ({
      ...sat,
      angle: sat.angle + sat.speed,
    }));
    onUpdate(updated);
  });

  const leoSats = satellites.filter(s => s.orbitType === 'LEO');
  const meoSats = satellites.filter(s => s.orbitType === 'MEO');
  const geoSats = satellites.filter(s => s.orbitType === 'GEO');

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={0.5} />
      <Earth />
      <OrbitRing radius={2} color="#3b82f6" />
      <OrbitRing radius={3} color="#8b5cf6" />
      <OrbitRing radius={4} color="#ec4899" />
      {leoSats.map(sat => (
        <SatelliteObject
          key={sat.id}
          satellite={sat}
          radius={2}
          onSelect={onSelect}
          onHover={onHover}
          isHovered={hoveredSatellite?.id === sat.id}
        />
      ))}
      {meoSats.map(sat => (
        <SatelliteObject
          key={sat.id}
          satellite={sat}
          radius={3}
          onSelect={onSelect}
          onHover={onHover}
          isHovered={hoveredSatellite?.id === sat.id}
        />
      ))}
      {geoSats.map(sat => (
        <SatelliteObject
          key={sat.id}
          satellite={sat}
          radius={4}
          onSelect={onSelect}
          onHover={onHover}
          isHovered={hoveredSatellite?.id === sat.id}
        />
      ))}
      {hoveredSatellite && (
        <Tooltip
          key={hoveredSatellite.id}
          satellite={hoveredSatellite}
          radius={hoveredSatellite.orbitType === 'LEO' ? 2 : hoveredSatellite.orbitType === 'MEO' ? 3 : 4}
          visible={true}
        />
      )}
    </>
  );
};

export const OrbitVisualization: React.FC<OrbitVisualizationProps> = ({
  satellites,
  onUpdate,
  onSelect,
  onSelectSatellite,
}) => {
  const [hoveredSatellite, setHoveredSatellite] = useState<Satellite | null>(null);

  const handleHover = useCallback((satellite: Satellite | null) => {
    setHoveredSatellite(satellite);
  }, []);

  const handleSelect = useCallback((satellite: Satellite) => {
    if (onSelect) onSelect(satellite);
    if (onSelectSatellite) onSelectSatellite(satellite);
  }, [onSelect, onSelectSatellite]);

  return (
    <div style={{ width: '100%', height: '600px', background: '#0F172A', borderRadius: '10px', border: '1px solid #1E293B', position: 'relative' }}>
      <Canvas camera={{ position: [0, 8, 8], fov: 50 }}>
        <Scene
          satellites={satellites}
          onUpdate={onUpdate}
          onSelect={handleSelect}
          onHover={handleHover}
          hoveredSatellite={hoveredSatellite}
        />
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={6}
          maxDistance={15}
        />
      </Canvas>
    </div>
  );
};
