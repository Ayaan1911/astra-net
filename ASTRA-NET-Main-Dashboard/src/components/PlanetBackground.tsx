import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import '../styles/PlanetBackground.css';

const Planet: React.FC<{ size: number; color: string; speed: number; distance: number }> = ({
  size,
  color,
  speed,
  distance,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += speed;
      meshRef.current.position.x = Math.cos(meshRef.current.rotation.y) * distance;
      meshRef.current.position.z = Math.sin(meshRef.current.rotation.y) * distance;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
    </mesh>
  );
};

const PlanetBackground: React.FC = () => {
  return (
    <div className="planet-background">
      <Canvas camera={{ position: [0, 15, 30], fov: 75 }}>
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#0088ff" />

        {/* Central Sun */}
        <mesh>
          <sphereGeometry args={[2, 32, 32]} />
          <meshStandardMaterial color="#e0a554" emissive="#e0a554" emissiveIntensity={1} />
        </mesh>

        {/* Planets */}
        <Planet size={0.8} color="#ff6b6b" speed={0.005} distance={10} />
        <Planet size={1.2} color="#4ecdc4" speed={0.003} distance={18} />
        <Planet size={0.6} color="#95e1d3" speed={0.004} distance={26} />
        <Planet size={1.5} color="#ffa07a" speed={0.002} distance={35} />

        {/* Orbit Lines */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={100}
              array={new Float32Array(
                Array.from({ length: 100 }, (_, i) => {
                  const angle = (i / 100) * Math.PI * 2;
                  return [Math.cos(angle) * 10, 0, Math.sin(angle) * 10];
                }).flat()
              )}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.2} />
        </lineSegments>

        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
};

export default PlanetBackground;
