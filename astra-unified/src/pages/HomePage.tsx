import { useState, useEffect, useRef, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { useAuth } from '../App';
import { threatApi } from '../services/api';

// Generate chart data
const generateChartData = () => Array.from({ length: 24 }, (_, i) => ({
    time: i,
    value: 30 + Math.random() * 40 + Math.sin(i * 0.5) * 15,
}));

// Common styles
const colors = {
    bg: '#050508',
    card: 'rgba(12, 12, 18, 0.95)',
    border: 'rgba(255, 255, 255, 0.06)',
    text: '#ffffff',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    blue: '#3b82f6',
    cyan: '#06b6d4',
    green: '#22c55e',
    amber: '#f59e0b',
    red: '#ef4444',
    purple: '#a855f7',
};

// Planet component
const GlowingPlanet = ({ position, size, color, glowColor, speed = 0.002 }: {
    position: [number, number, number]; size: number; color: string; glowColor: string; speed?: number;
}) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const glowRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += speed;
            meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
        }
        if (glowRef.current) {
            glowRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.05);
        }
    });

    return (
        <group position={position}>
            <Sphere ref={glowRef} args={[size * 1.3, 32, 32]}>
                <meshBasicMaterial color={glowColor} transparent opacity={0.15} />
            </Sphere>
            <Sphere ref={meshRef} args={[size, 64, 64]}>
                <meshStandardMaterial color={color} emissive={glowColor} emissiveIntensity={0.3} roughness={0.7} metalness={0.3} />
            </Sphere>
        </group>
    );
};

// Scene
const Scene3D = () => {
    const groupRef = useRef<THREE.Group>(null);
    useFrame((state) => {
        if (groupRef.current) groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    });

    return (
        <>
            <ambientLight intensity={0.3} />
            <pointLight position={[10, 10, 10]} color="#fff" intensity={1.5} />
            <pointLight position={[-10, -5, 10]} color="#3b82f6" intensity={0.8} />
            <Stars radius={200} depth={100} count={8000} factor={4} saturation={0.2} fade speed={0.3} />
            <group ref={groupRef}>
                <GlowingPlanet position={[0, 0, -20]} size={3} color="#f59e0b" glowColor="#fbbf24" speed={0.001} />
                <GlowingPlanet position={[-10, 2, -15]} size={1.5} color="#06b6d4" glowColor="#22d3ee" speed={0.003} />
                <GlowingPlanet position={[12, -1, -18]} size={1.2} color="#8b5cf6" glowColor="#a78bfa" speed={0.002} />
                <GlowingPlanet position={[6, 4, -25]} size={2} color="#10b981" glowColor="#34d399" speed={0.0015} />
            </group>
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.1} />
        </>
    );
};

// Sparkline
const Sparkline = ({ data, color }: { data: { time: number; value: number }[]; color: string }) => (
    <ResponsiveContainer width="100%" height={50}>
        <AreaChart data={data}>
            <defs>
                <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
            </defs>
            <Tooltip
                contentStyle={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 8, fontSize: 12 }}
                labelStyle={{ display: 'none' }}
            />
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#grad-${color.replace('#', '')})`} />
        </AreaChart>
    </ResponsiveContainer>
);

// Module Card
const ModuleCard = ({ title, subtitle, icon, accent, stats, chartData, onClick, delay }: {
    title: string; subtitle: string; icon: string; accent: string; stats: { label: string; value: string }[];
    chartData: { time: number; value: number }[]; onClick: () => void; delay: number;
}) => (
    <motion.button
        onClick={onClick}
        style={{
            width: '100%',
            textAlign: 'left' as const,
            background: colors.card,
            border: `1px solid ${colors.border}`,
            borderRadius: 20,
            padding: 24,
            cursor: 'pointer',
            position: 'relative' as const,
            overflow: 'hidden',
        }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        whileHover={{
            y: -4,
            boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 60px ${accent}15`,
            borderColor: `${accent}40`,
        }}
    >
        {/* Top accent line */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: accent }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                    width: 48, height: 48, borderRadius: 14,
                    background: `${accent}15`, border: `1px solid ${accent}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 24,
                }}>
                    {icon}
                </div>
                <div>
                    <h3 style={{
                        fontSize: 18, fontWeight: 700, color: 'white', marginBottom: 2,
                        fontFamily: "'Space Grotesk', sans-serif",
                    }}>
                        {title}
                    </h3>
                    <p style={{ fontSize: 13, color: colors.textMuted }}>{subtitle}</p>
                </div>
            </div>
            <div style={{
                width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.05)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: colors.textMuted, fontSize: 18,
            }}>
                →
            </div>
        </div>

        {/* Chart */}
        <div style={{ marginBottom: 16 }}>
            <Sparkline data={chartData} color={accent} />
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {stats.map((stat, i) => (
                <div key={i}>
                    <p style={{ fontSize: 22, fontWeight: 700, color: 'white', fontFamily: "'Space Grotesk', sans-serif" }}>
                        {stat.value}
                    </p>
                    <p style={{ fontSize: 12, color: colors.textMuted }}>{stat.label}</p>
                </div>
            ))}
        </div>
    </motion.button>
);

// Threat Score with component breakdowns
const ThreatScore = ({ score, components, loading }: {
    score: number;
    components?: { solar: number; earth: number; orbit: number };
    loading: boolean;
}) => {
    const getLevel = (s: number) => s < 20 ? 'LOW' : s < 40 ? 'GUARDED' : s < 60 ? 'ELEVATED' : s < 80 ? 'HIGH' : 'CRITICAL';
    const getColor = (s: number) => s < 20 ? colors.green : s < 40 ? '#eab308' : s < 60 ? colors.amber : s < 80 ? colors.red : '#dc2626';

    const color = getColor(score);
    const circumference = 2 * Math.PI * 80;
    const offset = circumference - (score / 100) * circumference;

    const comps = components || { solar: 45, earth: 38, orbit: 42 };

    if (loading) {
        return (
            <div style={{
                background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 40,
                display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 350,
            }}>
                <div style={{ width: 40, height: 40, border: '3px solid rgba(255,255,255,0.1)', borderTopColor: colors.blue, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            </div>
        );
    }

    return (
        <motion.div
            style={{
                background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 32,
                position: 'relative' as const, overflow: 'hidden',
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
        >
            {/* Glow */}
            <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                width: 200, height: 200, borderRadius: '50%',
                background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
                filter: 'blur(30px)',
            }} />

            <p style={{
                textAlign: 'center', fontSize: 11, fontWeight: 600, color: colors.textMuted,
                textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: 24,
            }}>
                Unified Threat Assessment
            </p>

            <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 20px' }}>
                <svg width="160" height="160" viewBox="0 0 200 200" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                    <motion.circle
                        cx="100" cy="100" r="80"
                        fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
                        style={{ filter: `drop-shadow(0 0 10px ${color})` }}
                    />
                </svg>
                <div style={{
                    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                }}>
                    <motion.span
                        style={{ fontSize: 42, fontWeight: 800, color, fontFamily: "'Space Grotesk', sans-serif" }}
                        key={score}
                        initial={{ scale: 1.2, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        {score}
                    </motion.span>
                    <span style={{ fontSize: 12, color: colors.textMuted }}>/ 100</span>
                </div>
            </div>

            <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <span style={{
                    fontSize: 18, fontWeight: 700, color, letterSpacing: '0.1em',
                    fontFamily: "'Space Grotesk', sans-serif",
                }}>
                    {getLevel(score)}
                </span>
            </div>

            {/* Component Scores */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                    { label: 'Solar', value: comps.solar, color: colors.amber, icon: '☀️' },
                    { label: 'Earth', value: comps.earth, color: colors.cyan, icon: '🌍' },
                    { label: 'Orbit', value: comps.orbit, color: colors.green, icon: '🛰️' },
                ].map(item => (
                    <div key={item.label}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: 12, color: colors.textSecondary, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span>{item.icon}</span> {item.label}
                            </span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: item.color }}>{item.value}%</span>
                        </div>
                        <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                            <motion.div
                                style={{ height: '100%', background: item.color, borderRadius: 3 }}
                                initial={{ width: 0 }}
                                animate={{ width: `${item.value}%` }}
                                transition={{ duration: 1, delay: 0.5 }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

const HomePage = () => {
    const navigate = useNavigate();
    const { userEmail, logout } = useAuth();
    const [score, setScore] = useState(45);
    const [components, setComponents] = useState({ solar: 45, earth: 38, orbit: 42 });
    const [loading, setLoading] = useState(true);
    const [chartData] = useState({
        solar: generateChartData(),
        earth: generateChartData(),
        orbit: generateChartData(),
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await threatApi.getUnifiedScore();
                console.log('📊 Unified Threat Score:', data);
                setScore(data.uts || data.score || 45);
                if (data.components) {
                    setComponents(data.components);
                }
            } catch (err) {
                console.error('Failed to fetch threat score:', err);
                setScore(45);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    return (
        <div style={{
            minHeight: '100vh',
            background: `linear-gradient(135deg, ${colors.bg} 0%, #0a0a12 50%, ${colors.bg} 100%)`,
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* 3D Background */}
            <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
                <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
                    <Suspense fallback={null}><Scene3D /></Suspense>
                </Canvas>
            </div>

            {/* Overlay */}
            <div style={{
                position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
                background: 'linear-gradient(to bottom, rgba(5,5,8,0.9) 0%, transparent 30%, transparent 70%, rgba(5,5,8,0.95) 100%)',
            }} />

            {/* Content */}
            <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <header style={{ borderBottom: `1px solid ${colors.border}`, background: 'rgba(5,5,8,0.8)', backdropFilter: 'blur(20px)' }}>
                    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <motion.div style={{ display: 'flex', alignItems: 'center', gap: 12 }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                            <div style={{
                                width: 42, height: 42, borderRadius: 12,
                                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.3)',
                            }}>
                                <span style={{ fontSize: 12, fontWeight: 800, color: 'white', fontFamily: "'Space Grotesk', sans-serif" }}>AN</span>
                            </div>
                            <div>
                                <h1 style={{
                                    fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif",
                                    background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                }}>
                                    ASTRA-NET
                                </h1>
                                <p style={{ fontSize: 11, color: colors.textMuted }}>Command Center</p>
                            </div>
                        </motion.div>

                        <motion.div style={{ display: 'flex', alignItems: 'center', gap: 16 }} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                padding: '8px 16px', borderRadius: 24,
                                background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)',
                            }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.green, animation: 'pulse 2s ease-in-out infinite' }} />
                                <span style={{ fontSize: 13, color: colors.green, fontWeight: 500 }}>Online</span>
                            </div>
                            <span style={{ fontSize: 14, color: colors.textSecondary }}>{userEmail}</span>
                            <button
                                onClick={() => { logout(); navigate('/login'); }}
                                style={{
                                    padding: '10px 20px', borderRadius: 10, background: 'transparent',
                                    border: `1px solid ${colors.border}`, color: colors.textSecondary,
                                    fontSize: 14, cursor: 'pointer', transition: 'all 0.2s',
                                }}
                            >
                                Logout
                            </button>
                        </motion.div>
                    </div>
                </header>

                {/* Main */}
                <main style={{ flex: 1, padding: '48px 32px' }}>
                    <div style={{ maxWidth: 1280, margin: '0 auto' }}>
                        <motion.div style={{ marginBottom: 40 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <h2 style={{ fontSize: 28, fontWeight: 700, color: 'white', marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>
                                Mission Overview
                            </h2>
                            <p style={{ fontSize: 15, color: colors.textMuted }}>Real-time space threat monitoring and analysis</p>
                        </motion.div>

                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
                            {/* Modules */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                                <ModuleCard
                                    title="ASTRA-ADITYA" subtitle="Solar Intelligence"
                                    icon="☀️" accent={colors.amber}
                                    chartData={chartData.solar}
                                    stats={[{ label: 'Kp Index', value: '5.2' }, { label: 'Solar Wind', value: '485 km/s' }]}
                                    onClick={() => navigate('/solar')} delay={0.1}
                                />
                                <ModuleCard
                                    title="ASTRA-BHUMI" subtitle="Earth Monitoring"
                                    icon="🌍" accent={colors.cyan}
                                    chartData={chartData.earth}
                                    stats={[{ label: 'Active Hazards', value: '8' }, { label: 'Regions Affected', value: '4' }]}
                                    onClick={() => navigate('/earth')} delay={0.2}
                                />
                                <ModuleCard
                                    title="ASTRA-KAKSHA" subtitle="Orbital Analysis"
                                    icon="🛰️" accent={colors.green}
                                    chartData={chartData.orbit}
                                    stats={[{ label: 'Tracked Objects', value: '2,847' }, { label: 'Collision Risk', value: '12%' }]}
                                    onClick={() => navigate('/orbit')} delay={0.3}
                                />
                            </div>

                            {/* Threat Score */}
                            <div>
                                <ThreatScore score={score} components={components} loading={loading} />
                            </div>
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer style={{ borderTop: `1px solid ${colors.border}`, padding: '16px 32px' }}>
                    <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: colors.textMuted }}>
                        <span>© 2024 ASTRA-NET • Runtime Terror</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: colors.green }} />
                            All systems operational
                        </span>
                    </div>
                </footer>
            </div>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
      `}</style>
        </div>
    );
};

export default HomePage;
