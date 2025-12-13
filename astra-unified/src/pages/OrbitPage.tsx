import { useState, useEffect, useRef, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Stars, Line } from '@react-three/drei';
import { LineChart, Line as RLine, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import * as THREE from 'three';
import { threatApi } from '../services/api';

const colors = {
    bg: '#050508',
    card: 'rgba(12, 12, 18, 0.95)',
    border: 'rgba(255, 255, 255, 0.06)',
    text: '#ffffff',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    green: '#22c55e',
    red: '#ef4444',
    blue: '#3b82f6',
    amber: '#f59e0b',
    purple: '#a855f7',
    cyan: '#06b6d4',
};

interface Satellite {
    id: string; name: string; type: 'satellite' | 'debris' | 'station';
    orbitRadius: number; angle: number; speed: number; inclination: number;
    risk: 'low' | 'medium' | 'high'; altitude: number; velocity: number;
}

const generateSatellites = (): Satellite[] => {
    const names = ['ISS', 'Hubble', 'GPS-IIF-1', 'Starlink-1542', 'GOES-16', 'Tiangong', 'NOAA-20', 'Landsat-9', 'GOES-17', 'Terra'];
    return Array.from({ length: 50 }, (_, i) => ({
        id: `sat-${i}`,
        name: i < names.length ? names[i] : `Debris-${3000 + i}`,
        type: i < 10 ? (i === 0 || i === 5 ? 'station' : 'satellite') : 'debris',
        orbitRadius: 2.5 + Math.random() * 3,
        angle: Math.random() * Math.PI * 2,
        speed: 0.003 + Math.random() * 0.007,
        inclination: (Math.random() - 0.5) * Math.PI * 0.5,
        risk: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
        altitude: 400 + Math.random() * 1200,
        velocity: 7.5 + Math.random() * 1.5,
    }));
};

// Earth
const Earth = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    useFrame(() => { if (meshRef.current) meshRef.current.rotation.y += 0.001; });

    return (
        <group>
            <Sphere args={[2.1, 64, 64]}>
                <meshBasicMaterial color={colors.cyan} transparent opacity={0.05} />
            </Sphere>
            <Sphere ref={meshRef} args={[2, 64, 64]}>
                <meshStandardMaterial color="#0ea5e9" emissive="#0369a1" emissiveIntensity={0.2} roughness={0.8} metalness={0.2} />
            </Sphere>
        </group>
    );
};

// Orbit Ring
const OrbitRing = ({ radius, color }: { radius: number; color: string }) => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    return <Line points={points} color={color} lineWidth={1} transparent opacity={0.2} />;
};

// Satellite
const SatelliteObj = ({ sat, onSelect }: { sat: Satellite; onSelect: (s: Satellite) => void }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHovered] = useState(false);

    useFrame(() => {
        if (meshRef.current) {
            sat.angle += sat.speed;
            const x = Math.cos(sat.angle) * sat.orbitRadius;
            const z = Math.sin(sat.angle) * sat.orbitRadius;
            const y = Math.sin(sat.inclination) * Math.sin(sat.angle) * sat.orbitRadius * 0.3;
            meshRef.current.position.set(x, y, z);
        }
    });

    const typeColors = { satellite: colors.green, debris: colors.red, station: colors.blue };
    return (
        <mesh
            ref={meshRef}
            onClick={() => onSelect(sat)}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
        >
            <sphereGeometry args={[hovered ? 0.1 : 0.06, 16, 16]} />
            <meshBasicMaterial color={typeColors[sat.type]} />
        </mesh>
    );
};

// 3D Scene
const Scene3D = ({ satellites, onSelect }: { satellites: Satellite[]; onSelect: (s: Satellite) => void }) => (
    <>
        <ambientLight intensity={0.4} />
        <pointLight position={[15, 10, 10]} color="#fff" intensity={1.5} />
        <pointLight position={[-10, -10, 10]} color={colors.blue} intensity={0.8} />
        <Stars radius={200} depth={100} count={6000} factor={4} saturation={0.2} fade speed={0.3} />
        <Earth />
        <OrbitRing radius={3} color={colors.green} />
        <OrbitRing radius={4} color={colors.blue} />
        <OrbitRing radius={5} color={colors.purple} />
        {satellites.map(sat => <SatelliteObj key={sat.id} sat={sat} onSelect={onSelect} />)}
        <OrbitControls enableZoom enablePan={false} minDistance={5} maxDistance={20} />
    </>
);

// Stats Card
const StatCard = ({ icon, value, label, color }: { icon: string; value: string | number; label: string; color: string }) => (
    <motion.div
        style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 18, textAlign: 'center' }}
        whileHover={{ y: -2 }}
    >
        <span style={{ fontSize: 26, display: 'block', marginBottom: 10 }}>{icon}</span>
        <p style={{ fontSize: 28, fontWeight: 700, color, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{value}</p>
        <p style={{ fontSize: 12, color: colors.textMuted }}>{label}</p>
    </motion.div>
);

// Alert Item
const AlertItem = ({ satellites, time, severity }: { satellites: string[]; time: string; severity: 'high' | 'medium' | 'low' }) => {
    const severityColors = { high: colors.red, medium: '#eab308', low: colors.green };
    return (
        <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.02)', borderLeft: `3px solid ${severityColors[severity]}` }}>
            <p style={{ fontSize: 14, color: 'white', marginBottom: 4 }}>
                Conjunction: <span style={{ fontWeight: 600 }}>{satellites.join(' & ')}</span>
            </p>
            <p style={{ fontSize: 12, color: colors.textMuted }}>ETA: {time}</p>
        </div>
    );
};

// Object List Item
const ObjectItem = ({ sat, onClick }: { sat: Satellite; onClick: () => void }) => {
    const typeColors = { satellite: 'bg-green-500', debris: 'bg-red-500', station: 'bg-blue-500' };
    const riskColors = { low: colors.green, medium: '#eab308', high: colors.red };
    const dotBg = { satellite: colors.green, debris: colors.red, station: colors.blue };

    return (
        <button
            onClick={onClick}
            style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderRadius: 12, background: 'transparent', border: 'none',
                cursor: 'pointer', transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: dotBg[sat.type] }} />
                <span style={{ fontSize: 14, color: colors.textSecondary }}>{sat.name}</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: riskColors[sat.risk] }}>{sat.risk}</span>
        </button>
    );
};

// Detail Modal
const DetailModal = ({ object, onClose }: { object: Satellite; onClose: () => void }) => {
    const typeColors = { satellite: colors.green, debris: colors.red, station: colors.blue };
    const chartData = Array.from({ length: 12 }, (_, i) => ({ time: `${i * 2}h`, distance: 5 + Math.random() * 10 }));

    return (
        <>
            <motion.div
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 40 }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose}
            />
            <motion.div
                style={{
                    position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 50,
                    background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 28, width: 400,
                    boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
                }}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                    <div>
                        <h3 style={{ fontSize: 22, fontWeight: 700, color: typeColors[object.type], fontFamily: "'Space Grotesk', sans-serif" }}>{object.name}</h3>
                        <span style={{ fontSize: 12, color: colors.textMuted, textTransform: 'capitalize' }}>{object.type}</span>
                    </div>
                    <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: colors.textMuted, fontSize: 20, cursor: 'pointer' }}>✕</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                    {[
                        { label: 'Altitude', value: `${object.altitude.toFixed(0)} km` },
                        { label: 'Velocity', value: `${object.velocity.toFixed(1)} km/s` },
                        { label: 'Inclination', value: `${(object.inclination * 57.3).toFixed(1)}°` },
                        { label: 'Risk Level', value: object.risk.toUpperCase() },
                    ].map((item, i) => (
                        <div key={i} style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.03)' }}>
                            <p style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4 }}>{item.label}</p>
                            <p style={{ fontSize: 15, fontWeight: 600, color: 'white' }}>{item.value}</p>
                        </div>
                    ))}
                </div>

                <div>
                    <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 12 }}>Closest Approach (24h)</p>
                    <ResponsiveContainer width="100%" height={120}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="time" tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 8 }} />
                            <RLine type="monotone" dataKey="distance" stroke={typeColors[object.type]} strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>
        </>
    );
};

const OrbitPage = () => {
    const navigate = useNavigate();
    const [satellites, setSatellites] = useState<Satellite[]>([]);
    const [selected, setSelected] = useState<Satellite | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        threatApi.getOrbitObjects().finally(() => {
            setSatellites(generateSatellites());
            setLoading(false);
        });
    }, []);

    const stats = {
        satellites: satellites.filter(s => s.type === 'satellite').length,
        debris: satellites.filter(s => s.type === 'debris').length,
        risk: 12,
        conjunctions: 3,
    };

    const alerts = [
        { satellites: ['ISS', 'Debris-3021'], time: '2h 15m', severity: 'high' as const },
        { satellites: ['Starlink-1542', 'Debris-3045'], time: '6h 30m', severity: 'medium' as const },
        { satellites: ['GPS-IIF-1', 'Debris-3012'], time: '12h', severity: 'low' as const },
    ];

    return (
        <div style={{ minHeight: '100vh', background: `linear-gradient(135deg, ${colors.bg} 0%, #0a0a12 100%)` }}>
            {/* Header */}
            <header style={{ borderBottom: `1px solid ${colors.border}`, background: 'rgba(5,5,8,0.9)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 20 }}>
                <div style={{ maxWidth: 1280, margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <button onClick={() => navigate('/')} style={{ padding: '10px 18px', borderRadius: 10, background: 'transparent', border: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 14, cursor: 'pointer' }}>
                            ← Back
                        </button>
                        <div style={{ width: 1, height: 24, background: colors.border }} />
                        <div>
                            <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", background: 'linear-gradient(135deg, #34d399, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                ASTRA-KAKSHA
                            </h1>
                            <p style={{ fontSize: 12, color: colors.textMuted }}>Orbital Debris Analysis</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 13, color: colors.textSecondary }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.green }} /> Satellite</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.red }} /> Debris</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.blue }} /> Station</div>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main style={{ maxWidth: 1280, margin: '0 auto', padding: 32 }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
                        <div style={{ width: 40, height: 40, border: '3px solid rgba(255,255,255,0.1)', borderTopColor: colors.green, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    </div>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        {/* Stats */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                            <StatCard icon="🛰️" value={stats.satellites} label="Active Satellites" color={colors.green} />
                            <StatCard icon="💫" value={stats.debris} label="Tracked Debris" color={colors.red} />
                            <StatCard icon="⚠️" value={`${stats.risk}%`} label="Collision Risk" color={colors.amber} />
                            <StatCard icon="🔄" value={stats.conjunctions} label="Pending Conjunctions" color={colors.purple} />
                        </div>

                        {/* Main Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
                            {/* 3D */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 8 }}>
                                <div style={{ borderRadius: 16, overflow: 'hidden', height: 480 }}>
                                    <Canvas camera={{ position: [0, 5, 12], fov: 50 }}>
                                        <Suspense fallback={null}>
                                            <Scene3D satellites={satellites} onSelect={setSelected} />
                                        </Suspense>
                                    </Canvas>
                                </div>
                                <p style={{ textAlign: 'center', fontSize: 12, color: colors.textMuted, marginTop: 12 }}>
                                    Drag to rotate • Scroll to zoom • Click objects for details
                                </p>
                            </div>

                            {/* Side */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                {/* Alerts */}
                                <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 20 }}>
                                    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 16 }}>Conjunction Alerts</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                        {alerts.map((a, i) => <AlertItem key={i} {...a} />)}
                                    </div>
                                </div>

                                {/* Objects */}
                                <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 20 }}>
                                    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 12 }}>Tracked Objects</h3>
                                    <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                                        {satellites.slice(0, 15).map(sat => (
                                            <ObjectItem key={sat.id} sat={sat} onClick={() => setSelected(sat)} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </main>

            <AnimatePresence>
                {selected && <DetailModal object={selected} onClose={() => setSelected(null)} />}
            </AnimatePresence>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

export default OrbitPage;
