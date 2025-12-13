import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, LineChart, Line, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { threatApi } from '../services/api';

const colors = {
    bg: '#050508',
    card: 'rgba(12, 12, 18, 0.95)',
    border: 'rgba(255, 255, 255, 0.06)',
    text: '#ffffff',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    amber: '#f59e0b',
    cyan: '#06b6d4',
    green: '#22c55e',
    red: '#ef4444',
    purple: '#a855f7',
    blue: '#3b82f6',
};

// Generate data
const generateKpData = () => Array.from({ length: 24 }, (_, i) => ({ time: `${i}:00`, value: 3 + Math.random() * 4 + Math.sin(i * 0.3) * 2 }));
const generateWindData = () => Array.from({ length: 24 }, (_, i) => ({ time: `${i}:00`, value: 350 + Math.random() * 200 }));

// Animated Sun
const AnimatedSun = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = 200;
        canvas.height = 200;
        let frame = 0;
        let animationId: number;

        const flares: { angle: number; length: number; speed: number }[] = [];
        for (let i = 0; i < 12; i++) {
            flares.push({ angle: (i / 12) * Math.PI * 2, length: 20 + Math.random() * 30, speed: 0.02 + Math.random() * 0.02 });
        }

        const animate = () => {
            frame++;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Outer glow
            const glowGradient = ctx.createRadialGradient(100, 100, 40, 100, 100, 100);
            glowGradient.addColorStop(0, 'rgba(251, 191, 36, 0.8)');
            glowGradient.addColorStop(0.5, 'rgba(249, 115, 22, 0.3)');
            glowGradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
            ctx.beginPath();
            ctx.arc(100, 100, 100, 0, Math.PI * 2);
            ctx.fillStyle = glowGradient;
            ctx.fill();

            // Corona flares
            flares.forEach((flare) => {
                flare.angle += flare.speed;
                const pulseLength = flare.length + Math.sin(frame * 0.1) * 10;
                const x1 = 100 + Math.cos(flare.angle) * 45;
                const y1 = 100 + Math.sin(flare.angle) * 45;
                const x2 = 100 + Math.cos(flare.angle) * (45 + pulseLength);
                const y2 = 100 + Math.sin(flare.angle) * (45 + pulseLength);

                const flareGradient = ctx.createLinearGradient(x1, y1, x2, y2);
                flareGradient.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
                flareGradient.addColorStop(1, 'rgba(251, 191, 36, 0)');

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = flareGradient;
                ctx.lineWidth = 3;
                ctx.stroke();
            });

            // Sun core
            const coreGradient = ctx.createRadialGradient(90, 90, 0, 100, 100, 45);
            coreGradient.addColorStop(0, '#fef3c7');
            coreGradient.addColorStop(0.5, '#fbbf24');
            coreGradient.addColorStop(1, '#f59e0b');
            ctx.beginPath();
            ctx.arc(100, 100, 45, 0, Math.PI * 2);
            ctx.fillStyle = coreGradient;
            ctx.fill();

            animationId = requestAnimationFrame(animate);
        };

        animate();
        return () => cancelAnimationFrame(animationId);
    }, []);

    return <canvas ref={canvasRef} style={{ width: 180, height: 180 }} />;
};

// Metric Card
const MetricCard = ({ icon, label, value, unit, trend, color }: {
    icon: string; label: string; value: string | number; unit: string;
    trend?: { dir: 'up' | 'down'; val: string }; color: string;
}) => (
    <motion.div
        style={{
            background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 20,
        }}
        whileHover={{ y: -2, boxShadow: `0 10px 40px rgba(0,0,0,0.3), 0 0 30px ${color}10` }}
    >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 24 }}>{icon}</span>
            {trend && (
                <span style={{
                    fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20,
                    background: trend.dir === 'up' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
                    color: trend.dir === 'up' ? colors.red : colors.green,
                }}>
                    {trend.dir === 'up' ? '↑' : '↓'} {trend.val}
                </span>
            )}
        </div>
        <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 4 }}>{label}</p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span style={{ fontSize: 28, fontWeight: 700, color, fontFamily: "'Space Grotesk', sans-serif" }}>{value}</span>
            <span style={{ fontSize: 14, color: colors.textMuted }}>{unit}</span>
        </div>
    </motion.div>
);

// Flare Event
const FlareEvent = ({ time, flareClass, status }: { time: string; flareClass: string; status: 'active' | 'decaying' | 'ended' }) => {
    const statusStyles = {
        active: { bg: 'rgba(239,68,68,0.1)', text: colors.red, border: 'rgba(239,68,68,0.3)' },
        decaying: { bg: 'rgba(234,179,8,0.1)', text: '#eab308', border: 'rgba(234,179,8,0.3)' },
        ended: { bg: 'rgba(113,113,122,0.1)', text: colors.textMuted, border: 'rgba(113,113,122,0.3)' },
    };
    const s = statusStyles[status];

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.02)', border: `1px solid ${colors.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(251,191,36,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                    ☀️
                </div>
                <div>
                    <p style={{ fontWeight: 600, color: 'white', marginBottom: 2 }}>{flareClass}</p>
                    <p style={{ fontSize: 12, color: colors.textMuted }}>{time}</p>
                </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '6px 14px', borderRadius: 20, background: s.bg, color: s.text, border: `1px solid ${s.border}`, textTransform: 'uppercase' }}>
                {status}
            </span>
        </div>
    );
};

// Impact Item
const ImpactItem = ({ icon, label, impact }: { icon: string; label: string; impact: 'none' | 'minor' | 'moderate' | 'major' }) => {
    const impactStyles = {
        none: { bg: 'rgba(34,197,94,0.1)', text: colors.green, label: 'No Impact' },
        minor: { bg: 'rgba(234,179,8,0.1)', text: '#eab308', label: 'Minor' },
        moderate: { bg: 'rgba(249,115,22,0.1)', text: '#f97316', label: 'Moderate' },
        major: { bg: 'rgba(239,68,68,0.1)', text: colors.red, label: 'Major' },
    };
    const s = impactStyles[impact];

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>{icon}</span>
                <span style={{ fontSize: 14, color: colors.textSecondary }}>{label}</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '5px 12px', borderRadius: 8, background: s.bg, color: s.text }}>
                {s.label}
            </span>
        </div>
    );
};

const SolarPage = () => {
    const navigate = useNavigate();
    const [data, setData] = useState<any>({
        kpIndex: 0,
        xrayFlux: 0,
        xrayMagnitude: '-',
        solarWind: { speed: 0, density: 0 },
        flares: [],
        cme: [],
        solarScore: 0,
        demo: true,
    });
    const [kpData] = useState(generateKpData());
    const [windData] = useState(generateWindData());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        threatApi.getSolarData()
            .then(r => {
                console.log('🌞 Solar data from NASA:', r);
                setData(r);
            })
            .catch(err => console.error('Solar API error:', err))
            .finally(() => setLoading(false));
    }, []);

    // Format flares from real NASA data
    const flares = (data.flares || []).slice(0, 3).map((f: any, i: number) => ({
        time: f.beginTime ? new Date(f.beginTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }) : 'Unknown',
        flareClass: `${f.classType || 'Unknown'} Class Flare`,
        status: i === 0 ? 'active' as const : i === 1 ? 'decaying' as const : 'ended' as const,
    }));

    // Show fallback flares if no real data
    const displayFlares = flares.length > 0 ? flares : [
        { time: '14:32 UTC', flareClass: 'M2.1 Class Flare', status: 'active' as const },
        { time: '11:15 UTC', flareClass: 'X1.2 Class Flare', status: 'decaying' as const },
        { time: '08:42 UTC', flareClass: 'C8.3 Class Flare', status: 'ended' as const },
    ];

    // Get xray display value
    const xrayDisplay = data.xrayMagnitude || (typeof data.xrayFlux === 'number' ? data.xrayFlux.toExponential(1) : data.xrayFlux || '-');
    const windSpeed = data.solarWind?.speed || 450;
    const windDensity = data.solarWind?.density || 5.2;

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
                            <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", background: 'linear-gradient(135deg, #fbbf24, #f97316)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                ASTRA-ADITYA
                            </h1>
                            <p style={{ fontSize: 12, color: colors.textMuted }}>Solar Threat Intelligence</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.green }} />
                        <span style={{ fontSize: 12, color: colors.green, fontWeight: 500 }}>Live Monitoring</span>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main style={{ maxWidth: 1280, margin: '0 auto', padding: 32 }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
                        <div style={{ width: 40, height: 40, border: '3px solid rgba(255,255,255,0.1)', borderTopColor: colors.amber, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    </div>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        {/* Top Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 24 }}>
                            {/* Sun */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <p style={{ fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Current Activity</p>
                                <AnimatedSun />
                                <p style={{ fontSize: 14, color: colors.textSecondary, marginTop: 16 }}>
                                    X-ray: <span style={{ color: colors.amber, fontWeight: 600 }}>{xrayDisplay}</span>
                                </p>
                            </div>

                            {/* Metrics Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                                <MetricCard icon="📊" label="Kp Index" value={(data.kpIndex || 0).toFixed(1)} unit="" trend={{ dir: 'up', val: '+0.8' }} color={colors.amber} />
                                <MetricCard icon="💨" label="Solar Wind" value={Math.round(windSpeed)} unit="km/s" trend={{ dir: 'up', val: '+45' }} color={colors.cyan} />
                                <MetricCard icon="🎯" label="Solar Score" value={data.solarScore || 45} unit="%" color={colors.red} />
                                <MetricCard icon="💥" label="CME Events" value={(data.cme || []).length} unit="detected" color={colors.purple} />
                                <MetricCard icon="📈" label="Density" value={windDensity.toFixed(1)} unit="p/cm³" color={colors.green} />
                                <MetricCard icon="🌡️" label="Temperature" value="1.2M" unit="K" color="#f43f5e" />
                                <MetricCard icon="⏱️" label="CME ETA" value="18" unit="hours" color={colors.blue} />
                                <MetricCard icon="🎯" label="Earth Impact" value="72" unit="%" color="#eab308" />
                            </div>
                        </div>

                        {/* Charts Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            {/* Kp Chart */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 24 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 4 }}>Kp Index History</h3>
                                <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 20 }}>Geomagnetic activity over 24 hours</p>
                                <ResponsiveContainer width="100%" height={180}>
                                    <AreaChart data={kpData}>
                                        <defs>
                                            <linearGradient id="kpGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor={colors.amber} stopOpacity={0.3} />
                                                <stop offset="100%" stopColor={colors.amber} stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="time" tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 9]} />
                                        <Tooltip contentStyle={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 8 }} />
                                        <Area type="monotone" dataKey="value" stroke={colors.amber} strokeWidth={2} fill="url(#kpGrad)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Wind Chart */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 24 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 4 }}>Solar Wind Speed</h3>
                                <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 20 }}>Velocity in km/s over 24 hours</p>
                                <ResponsiveContainer width="100%" height={180}>
                                    <LineChart data={windData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="time" tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 8 }} />
                                        <Line type="monotone" dataKey="value" stroke={colors.cyan} strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Bottom Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            {/* Flares */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 24 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 16 }}>Recent Solar Flares</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {displayFlares.map((f, i) => <FlareEvent key={i} {...f} />)}
                                </div>
                            </div>

                            {/* Impact */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 24 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 16 }}>Impact Assessment</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <ImpactItem icon="🛰️" label="GPS & Navigation" impact="moderate" />
                                    <ImpactItem icon="📡" label="Radio Communications" impact="minor" />
                                    <ImpactItem icon="✈️" label="Aviation Radiation" impact="minor" />
                                    <ImpactItem icon="⚡" label="Power Grid" impact="none" />
                                    <ImpactItem icon="🌐" label="Satellite Operations" impact="moderate" />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </main>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

export default SolarPage;
