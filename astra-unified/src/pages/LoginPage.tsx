import { useState, useRef, useEffect, Suspense, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useAuth } from '../App';
import { authApi } from '../services/api';

// Styles
const styles = {
    page: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a12 0%, #0f0f1a 50%, #0a0a12 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative' as const,
        overflow: 'hidden',
    },
    canvas: {
        position: 'fixed' as const,
        inset: 0,
        zIndex: 0,
    },
    overlay: {
        position: 'fixed' as const,
        inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 0%, rgba(10,10,18,0.8) 70%)',
        zIndex: 1,
        pointerEvents: 'none' as const,
    },
    content: {
        position: 'relative' as const,
        zIndex: 10,
        width: '100%',
        maxWidth: '420px',
        padding: '24px',
    },
    logo: {
        textAlign: 'center' as const,
        marginBottom: '48px',
    },
    logoIcon: {
        width: '72px',
        height: '72px',
        margin: '0 auto 20px',
        borderRadius: '20px',
        background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 20px 60px rgba(59, 130, 246, 0.4), 0 0 100px rgba(139, 92, 246, 0.2)',
    },
    logoText: {
        fontSize: '14px',
        fontWeight: 800,
        color: 'white',
        fontFamily: "'Space Grotesk', sans-serif",
        letterSpacing: '0.05em',
    },
    title: {
        fontSize: '36px',
        fontWeight: 700,
        background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #f472b6 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '8px',
        fontFamily: "'Space Grotesk', sans-serif",
        letterSpacing: '-0.02em',
    },
    subtitle: {
        color: '#71717a',
        fontSize: '14px',
        letterSpacing: '0.1em',
        textTransform: 'uppercase' as const,
    },
    card: {
        background: 'rgba(15, 15, 20, 0.8)',
        backdropFilter: 'blur(40px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '24px',
        padding: '40px',
        boxShadow: '0 30px 80px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
    },
    cardTitle: {
        fontSize: '24px',
        fontWeight: 600,
        color: 'white',
        textAlign: 'center' as const,
        marginBottom: '8px',
    },
    cardSubtitle: {
        fontSize: '14px',
        color: '#a1a1aa',
        textAlign: 'center' as const,
        marginBottom: '32px',
    },
    inputGroup: {
        marginBottom: '24px',
    },
    label: {
        display: 'block',
        fontSize: '13px',
        fontWeight: 500,
        color: '#a1a1aa',
        marginBottom: '10px',
        letterSpacing: '0.02em',
    },
    input: {
        width: '100%',
        padding: '16px 20px',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '14px',
        color: 'white',
        fontSize: '16px',
        outline: 'none',
        transition: 'all 0.3s ease',
    },
    inputFocused: {
        borderColor: '#3b82f6',
        boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.15)',
    },
    button: {
        width: '100%',
        padding: '18px 24px',
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        border: 'none',
        borderRadius: '14px',
        color: 'white',
        fontSize: '16px',
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        transition: 'all 0.3s ease',
        boxShadow: '0 8px 30px rgba(59, 130, 246, 0.35)',
    },
    error: {
        padding: '14px',
        background: 'rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        borderRadius: '12px',
        color: '#f87171',
        fontSize: '14px',
        textAlign: 'center' as const,
        marginBottom: '16px',
    },
    otpContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        marginBottom: '24px',
    },
    otpInput: {
        width: '52px',
        height: '62px',
        textAlign: 'center' as const,
        fontSize: '24px',
        fontWeight: 600,
        fontFamily: "'JetBrains Mono', monospace",
        background: 'rgba(255, 255, 255, 0.03)',
        border: '2px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '14px',
        color: 'white',
        outline: 'none',
        transition: 'all 0.3s ease',
    },
    timer: {
        textAlign: 'center' as const,
        color: '#71717a',
        fontSize: '14px',
        marginBottom: '20px',
    },
    backBtn: {
        width: '100%',
        padding: '14px',
        background: 'transparent',
        border: 'none',
        color: '#71717a',
        fontSize: '14px',
        cursor: 'pointer',
        marginTop: '12px',
    },
    footer: {
        textAlign: 'center' as const,
        marginTop: '32px',
        color: '#52525b',
        fontSize: '12px',
    },
    asteroidBtn: {
        position: 'fixed' as const,
        bottom: '24px',
        right: '24px',
        padding: '14px 20px',
        background: 'rgba(139, 92, 246, 0.2)',
        border: '1px solid rgba(139, 92, 246, 0.4)',
        borderRadius: '16px',
        color: '#a78bfa',
        fontSize: '14px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        zIndex: 20,
        transition: 'all 0.3s ease',
    },
};

// Asteroid component with realistic trail and effects
interface AsteroidData {
    id: number;
    x: number;
    y: number;
    size: number;
    speedY: number;
    speedX: number;
    rotation: number;
    rotationSpeed: number;
    trail: { x: number; y: number; opacity: number }[];
}

// Explosion particle
const Explosion = ({ x, y, onComplete }: { x: number; y: number; onComplete: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onComplete, 800);
        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <motion.div
            style={{
                position: 'fixed',
                left: x - 50,
                top: y - 50,
                width: 100,
                height: 100,
                zIndex: 16,
                pointerEvents: 'none',
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
        >
            {/* Core flash */}
            <div style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background: 'radial-gradient(circle, #fef3c7 0%, #fbbf24 30%, #f97316 60%, transparent 100%)',
            }} />
            {/* Particles */}
            {Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                    key={i}
                    style={{
                        position: 'absolute',
                        left: 45,
                        top: 45,
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: i % 2 === 0 ? '#fbbf24' : '#f97316',
                    }}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                    animate={{
                        x: Math.cos((i / 8) * Math.PI * 2) * 80,
                        y: Math.sin((i / 8) * Math.PI * 2) * 80,
                        scale: 0,
                        opacity: 0,
                    }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                />
            ))}
        </motion.div>
    );
};

const Asteroid = ({ data, onComplete, onExplode }: {
    data: AsteroidData;
    onComplete: () => void;
    onExplode: (x: number, y: number) => void;
}) => {
    const posRef = useRef({ x: data.x, y: data.y, rotation: data.rotation });
    const [renderPos, setRenderPos] = useState({ x: data.x, y: data.y, rotation: data.rotation });
    const doneRef = useRef(false);

    useEffect(() => {
        let frameId: number;

        const tick = () => {
            if (doneRef.current) return;

            posRef.current.y += data.speedY;
            posRef.current.x += data.speedX;
            posRef.current.rotation += data.rotationSpeed;

            // Hit bottom?
            if (posRef.current.y >= window.innerHeight - 40) {
                doneRef.current = true;
                onExplode(posRef.current.x + data.size / 2, window.innerHeight - 20);
                onComplete();
                return;
            }

            setRenderPos({ ...posRef.current });
            frameId = requestAnimationFrame(tick);
        };

        frameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frameId);
    }, [data, onComplete, onExplode]);

    if (doneRef.current) return null;

    return (
        <>
            {/* Simple CSS Fire Trail */}
            <div style={{
                position: 'fixed',
                left: renderPos.x + data.size / 2 - 10,
                top: renderPos.y,
                width: 20,
                height: 80,
                background: 'linear-gradient(to top, transparent, rgba(249,115,22,0.7) 20%, rgba(251,191,36,0.9) 50%, #fef3c7)',
                borderRadius: '50%',
                filter: 'blur(6px)',
                zIndex: 14,
                pointerEvents: 'none',
            }} />

            {/* Asteroid */}
            <div style={{
                position: 'fixed',
                left: renderPos.x,
                top: renderPos.y,
                fontSize: data.size,
                transform: `rotate(${renderPos.rotation}deg)`,
                zIndex: 15,
                pointerEvents: 'none',
                filter: 'drop-shadow(0 0 12px rgba(251,191,36,0.8))',
            }}>
                🪨
            </div>
        </>
    );
};

// Floating Orb
const FloatingOrb = ({ position, color, size }: { position: [number, number, number]; color: string; size: number }) => {
    const ref = useRef<THREE.Mesh>(null);
    const offset = useRef(Math.random() * Math.PI * 2);

    useFrame((state) => {
        if (ref.current) {
            ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + offset.current) * 1.5;
            ref.current.position.x = position[0] + Math.cos(state.clock.elapsedTime * 0.3 + offset.current) * 0.5;
        }
    });

    return (
        <mesh ref={ref} position={position}>
            <sphereGeometry args={[size, 32, 32]} />
            <meshBasicMaterial color={color} transparent opacity={0.6} />
        </mesh>
    );
};

// Camera movement
const CameraAnimation = () => {
    const { camera } = useThree();
    useFrame((state) => {
        camera.position.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.5;
        camera.position.y = Math.cos(state.clock.elapsedTime * 0.1) * 0.3;
    });
    return null;
};

// Scene
const Scene3D = () => (
    <>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} color="#3b82f6" intensity={1.5} />
        <pointLight position={[-10, -5, 5]} color="#8b5cf6" intensity={1} />

        <Stars radius={100} depth={50} count={4000} factor={3} saturation={0.2} fade speed={0.5} />

        <FloatingOrb position={[-6, 2, -10]} color="#3b82f6" size={1} />
        <FloatingOrb position={[8, -1, -15]} color="#8b5cf6" size={1.5} />
        <FloatingOrb position={[3, 4, -12]} color="#06b6d4" size={0.8} />
        <FloatingOrb position={[-8, -3, -18]} color="#f43f5e" size={1.2} />

        <CameraAnimation />
    </>
);

const LoginPage = () => {
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAuth();

    const [step, setStep] = useState<1 | 2>(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [timer, setTimer] = useState(0);
    const [inputFocused, setInputFocused] = useState(false);
    const [asteroids, setAsteroids] = useState<AsteroidData[]>([]);
    const [explosions, setExplosions] = useState<{ id: number; x: number; y: number }[]>([]);
    const asteroidIdRef = useRef(0);
    const explosionIdRef = useRef(0);
    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (isAuthenticated) navigate('/');
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer(t => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    // Spawn asteroids
    const spawnAsteroids = useCallback(() => {
        const newAsteroids: AsteroidData[] = [];
        for (let i = 0; i < 20; i++) {
            const startX = Math.random() * window.innerWidth;
            newAsteroids.push({
                id: asteroidIdRef.current++,
                x: startX,
                y: -100 - Math.random() * 400,
                size: 28 + Math.random() * 28,
                speedY: 10 + Math.random() * 8,
                speedX: (Math.random() - 0.5) * 4, // Slight horizontal drift
                rotation: Math.random() * 360,
                rotationSpeed: 3 + Math.random() * 6,
                trail: [],
            });
        }
        setAsteroids(prev => [...prev, ...newAsteroids]);
    }, []);

    const removeAsteroid = useCallback((id: number) => {
        setAsteroids(prev => prev.filter(a => a.id !== id));
    }, []);

    const handleExplode = useCallback((x: number, y: number) => {
        setExplosions(prev => [...prev, { id: explosionIdRef.current++, x, y }]);
    }, []);

    const removeExplosion = useCallback((id: number) => {
        setExplosions(prev => prev.filter(e => e.id !== id));
    }, []);

    const handleSendOtp = async () => {
        if (!email || !email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }
        setLoading(true);
        setError('');
        try { await authApi.requestOtp(email); } catch { /* demo */ }
        setStep(2);
        setTimer(60);
        setLoading(false);
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);
        if (value && index < 5) otpRefs.current[index + 1]?.focus();
    };

    const handleVerifyOtp = async () => {
        if (otp.join('').length !== 6) {
            setError('Please enter the complete code');
            return;
        }
        setLoading(true);
        try { await authApi.verifyOtp(email, otp.join('')); } catch { /* demo */ }
        login(email);
        navigate('/');
    };

    return (
        <div style={styles.page}>
            <div style={styles.canvas}>
                <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
                    <Suspense fallback={null}>
                        <Scene3D />
                    </Suspense>
                </Canvas>
            </div>

            <div style={styles.overlay} />

            {/* Asteroid Rain */}
            <AnimatePresence>
                {asteroids.map(a => (
                    <Asteroid
                        key={a.id}
                        data={a}
                        onComplete={() => removeAsteroid(a.id)}
                        onExplode={handleExplode}
                    />
                ))}
                {explosions.map(e => (
                    <Explosion
                        key={e.id}
                        x={e.x}
                        y={e.y}
                        onComplete={() => removeExplosion(e.id)}
                    />
                ))}
            </AnimatePresence>

            <motion.div
                style={styles.content}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <motion.div
                    style={styles.logo}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <motion.div
                        style={styles.logoIcon}
                        whileHover={{ scale: 1.05, rotate: 5 }}
                    >
                        <span style={styles.logoText}>AN</span>
                    </motion.div>
                    <h1 style={styles.title}>ASTRA-NET</h1>
                    <p style={styles.subtitle}>Space Command Center</p>
                </motion.div>

                <motion.div
                    style={styles.card}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <AnimatePresence mode="wait">
                        {step === 1 ? (
                            <motion.div
                                key="email"
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 30 }}
                            >
                                <h2 style={styles.cardTitle}>Welcome Back</h2>
                                <p style={styles.cardSubtitle}>Sign in to access your command center</p>

                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => { setEmail(e.target.value); setError(''); }}
                                        placeholder="Enter your email"
                                        onFocus={() => setInputFocused(true)}
                                        onBlur={() => setInputFocused(false)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
                                        style={{
                                            ...styles.input,
                                            ...(inputFocused ? styles.inputFocused : {}),
                                        }}
                                    />
                                </div>

                                {error && (
                                    <motion.div
                                        style={styles.error}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <motion.button
                                    onClick={handleSendOtp}
                                    disabled={loading}
                                    style={{ ...styles.button, opacity: loading ? 0.7 : 1 }}
                                    whileHover={{ transform: 'translateY(-2px)', boxShadow: '0 12px 40px rgba(59, 130, 246, 0.45)' }}
                                    whileTap={{ transform: 'scale(0.98)' }}
                                >
                                    {loading ? (
                                        <>
                                            <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                                            Sending...
                                        </>
                                    ) : (
                                        <>🚀 Continue with Email</>
                                    )}
                                </motion.button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="otp"
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -30 }}
                            >
                                <h2 style={styles.cardTitle}>Check Your Email</h2>
                                <p style={styles.cardSubtitle}>
                                    Code sent to <span style={{ color: '#60a5fa' }}>{email}</span>
                                </p>

                                <div style={styles.otpContainer}>
                                    {otp.map((digit, i) => (
                                        <motion.input
                                            key={i}
                                            ref={(el) => { otpRefs.current[i] = el; }}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(i, e.target.value)}
                                            onKeyDown={(e) => e.key === 'Backspace' && !digit && i > 0 && otpRefs.current[i - 1]?.focus()}
                                            style={{
                                                ...styles.otpInput,
                                                borderColor: digit ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                                                boxShadow: digit ? '0 0 20px rgba(59, 130, 246, 0.2)' : 'none',
                                            }}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                        />
                                    ))}
                                </div>

                                {timer > 0 && (
                                    <p style={styles.timer}>
                                        Resend in <span style={{ color: '#60a5fa', fontFamily: "'JetBrains Mono', monospace" }}>{timer}s</span>
                                    </p>
                                )}

                                {error && (
                                    <motion.div style={styles.error} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                        {error}
                                    </motion.div>
                                )}

                                <motion.button
                                    onClick={handleVerifyOtp}
                                    disabled={loading}
                                    style={{ ...styles.button, background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', opacity: loading ? 0.7 : 1 }}
                                    whileHover={{ transform: 'translateY(-2px)' }}
                                    whileTap={{ transform: 'scale(0.98)' }}
                                >
                                    {loading ? 'Verifying...' : '🔐 Verify & Sign In'}
                                </motion.button>

                                <button
                                    onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); setError(''); }}
                                    style={styles.backBtn}
                                >
                                    ← Use different email
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                <p style={styles.footer}>
                    🛡️ Secured by ASTRA-NET • Runtime Terror
                </p>
            </motion.div>

            {/* Asteroid Rain Button */}
            <motion.button
                style={styles.asteroidBtn}
                onClick={spawnAsteroids}
                whileHover={{
                    scale: 1.05,
                    background: 'rgba(139, 92, 246, 0.4)',
                    boxShadow: '0 0 30px rgba(139, 92, 246, 0.5)',
                }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
            >
                ☄️ Asteroid Rain
            </motion.button>

            <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default LoginPage;
