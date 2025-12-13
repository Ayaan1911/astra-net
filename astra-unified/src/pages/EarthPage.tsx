import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import 'leaflet/dist/leaflet.css';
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
    blue: '#3b82f6',
    yellow: '#eab308',
};

type HazardType = 'heatwave' | 'flood' | 'wildfire' | 'drought';

interface Hazard {
    id: number; type: HazardType; lat: number; lng: number; intensity: number;
    region: string; affected: string; updated: string;
}

const hazards: Hazard[] = [
    { id: 1, type: 'heatwave', lat: 28.6139, lng: 77.2090, intensity: 0.85, region: 'Delhi NCR', affected: '32M', updated: '2 min ago' },
    { id: 2, type: 'wildfire', lat: 15.3173, lng: 75.7139, intensity: 0.65, region: 'Karnataka', affected: '1.2M', updated: '15 min ago' },
    { id: 3, type: 'flood', lat: 22.5726, lng: 88.3639, intensity: 0.75, region: 'West Bengal', affected: '8.5M', updated: '5 min ago' },
    { id: 4, type: 'heatwave', lat: 26.8467, lng: 80.9462, intensity: 0.9, region: 'Uttar Pradesh', affected: '45M', updated: '1 min ago' },
    { id: 5, type: 'drought', lat: 19.0760, lng: 72.8777, intensity: 0.55, region: 'Maharashtra', affected: '12M', updated: '30 min ago' },
    { id: 6, type: 'wildfire', lat: 12.9716, lng: 77.5946, intensity: 0.45, region: 'Bangalore', affected: '500K', updated: '1 hour ago' },
    { id: 7, type: 'flood', lat: 13.0827, lng: 80.2707, intensity: 0.7, region: 'Chennai', affected: '6M', updated: '10 min ago' },
];

const hazardConfig: Record<HazardType, { icon: string; label: string; color: string }> = {
    heatwave: { icon: '🔥', label: 'Heatwave', color: colors.red },
    flood: { icon: '🌊', label: 'Flood', color: colors.blue },
    wildfire: { icon: '🌲', label: 'Wildfire', color: '#f97316' },
    drought: { icon: '☀️', label: 'Drought', color: colors.yellow },
};

// Filter Button
const FilterBtn = ({ type, active, count, onClick }: { type: HazardType; active: boolean; count: number; onClick: () => void }) => {
    const cfg = hazardConfig[type];
    return (
        <motion.button
            onClick={onClick}
            style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderRadius: 14,
                background: active ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${active ? cfg.color : colors.border}`,
                cursor: 'pointer', transition: 'all 0.2s',
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            <span style={{ fontSize: 18 }}>{cfg.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'white' }}>{cfg.label}</span>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 12, background: `${cfg.color}20`, color: cfg.color }}>
                {count}
            </span>
        </motion.button>
    );
};

// Stat Card
const StatCard = ({ icon, value, label, color, suffix = '' }: { icon: string; value: number | string; label: string; color: string; suffix?: string }) => (
    <motion.div
        style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 16, textAlign: 'center' }}
        whileHover={{ y: -2, boxShadow: `0 10px 30px rgba(0,0,0,0.3)` }}
    >
        <span style={{ fontSize: 26, display: 'block', marginBottom: 8 }}>{icon}</span>
        <p style={{ fontSize: 28, fontWeight: 700, color, marginBottom: 2, fontFamily: "'Space Grotesk', sans-serif" }}>{value}{suffix}</p>
        <p style={{ fontSize: 12, color: colors.textMuted }}>{label}</p>
    </motion.div>
);

// Alert Card
const AlertCard = ({ message, time, severity, region }: { message: string; time: string; severity: 'high' | 'medium' | 'low'; region: string }) => {
    const severityColors = { high: colors.red, medium: colors.yellow, low: colors.green };
    const color = severityColors[severity];

    return (
        <motion.div
            style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.02)', borderLeft: `3px solid ${color}` }}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <p style={{ fontSize: 14, color: 'white' }}>{message}</p>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, animation: severity === 'high' ? 'pulse 2s infinite' : undefined }} />
            </div>
            <div style={{ display: 'flex', gap: 8, fontSize: 12, color: colors.textMuted }}>
                <span>{region}</span>
                <span>•</span>
                <span>{time}</span>
            </div>
        </motion.div>
    );
};

const EarthPage = () => {
    const navigate = useNavigate();
    const [activeType, setActiveType] = useState<HazardType>('heatwave');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        threatApi.getEarthHazards().finally(() => setLoading(false));
    }, []);

    const filtered = hazards.filter(h => h.type === activeType);
    const counts = { heatwave: 2, flood: 2, wildfire: 2, drought: 1 };

    const riskData = [
        { name: 'North', value: 78 }, { name: 'South', value: 45 },
        { name: 'East', value: 62 }, { name: 'West', value: 35 }, { name: 'Central', value: 55 },
    ];

    const alerts = [
        { message: 'Extreme heat warning issued', time: '2 min ago', severity: 'high' as const, region: 'Delhi NCR' },
        { message: 'Flood waters receding slowly', time: '15 min ago', severity: 'medium' as const, region: 'West Bengal' },
        { message: 'Air quality improving', time: '1 hour ago', severity: 'low' as const, region: 'Mumbai' },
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
                            <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", background: 'linear-gradient(135deg, #22d3ee, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                ASTRA-BHUMI
                            </h1>
                            <p style={{ fontSize: 12, color: colors.textMuted }}>Earth Hazard Monitoring</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.green }} />
                        <span style={{ fontSize: 12, color: colors.green, fontWeight: 500 }}>Updated: Just now</span>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main style={{ maxWidth: 1280, margin: '0 auto', padding: 32 }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
                        <div style={{ width: 40, height: 40, border: '3px solid rgba(255,255,255,0.1)', borderTopColor: colors.cyan, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    </div>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        {/* Filters */}
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            {(['heatwave', 'flood', 'wildfire', 'drought'] as HazardType[]).map(type => (
                                <FilterBtn key={type} type={type} active={activeType === type} count={counts[type]} onClick={() => setActiveType(type)} />
                            ))}
                        </div>

                        {/* Main Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
                            {/* Map */}
                            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 8, overflow: 'hidden' }}>
                                <div style={{ borderRadius: 16, overflow: 'hidden', height: 480 }}>
                                    <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution="" />
                                        {filtered.map(h => (
                                            <CircleMarker
                                                key={h.id}
                                                center={[h.lat, h.lng]}
                                                radius={h.intensity * 25}
                                                pathOptions={{ color: hazardConfig[h.type].color, fillColor: hazardConfig[h.type].color, fillOpacity: 0.4, weight: 2 }}
                                            >
                                                <Popup>
                                                    <div style={{ padding: 4 }}>
                                                        <p style={{ fontWeight: 600 }}>{h.region}</p>
                                                        <p style={{ fontSize: 13 }}>{hazardConfig[h.type].label} • {(h.intensity * 100).toFixed(0)}%</p>
                                                        <p style={{ fontSize: 12, color: '#666' }}>{h.affected} affected • {h.updated}</p>
                                                    </div>
                                                </Popup>
                                            </CircleMarker>
                                        ))}
                                    </MapContainer>
                                </div>
                            </div>

                            {/* Side Panel */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                {/* Stats */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <StatCard icon="🌡️" value={42} label="Max Temperature" color={colors.red} suffix="°C" />
                                    <StatCard icon="💨" value={156} label="AQI Index" color="#f97316" />
                                    <StatCard icon="💧" value={62} label="Humidity" color={colors.cyan} suffix="%" />
                                    <StatCard icon="⚠️" value={7} label="Active Hazards" color={colors.yellow} />
                                </div>

                                {/* Risk Bar Chart */}
                                <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 20 }}>
                                    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 16 }}>Regional Risk Index</h3>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <BarChart data={riskData} layout="vertical">
                                            <XAxis type="number" domain={[0, 100]} hide />
                                            <YAxis type="category" dataKey="name" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
                                            <Tooltip contentStyle={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 8 }} />
                                            <Bar dataKey="value" radius={4}>
                                                {riskData.map((entry, i) => (
                                                    <Cell key={i} fill={entry.value < 40 ? colors.green : entry.value < 70 ? colors.yellow : colors.red} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Alerts */}
                                <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 20 }}>
                                    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'white', marginBottom: 16 }}>Live Alerts</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                        {alerts.map((a, i) => <AlertCard key={i} {...a} />)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </main>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
        </div>
    );
};

export default EarthPage;
