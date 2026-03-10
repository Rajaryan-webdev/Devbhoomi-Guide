import React, { useState, useEffect } from 'react';
import RouteDetailModal from './RouteDetailModal';

function statusColor(s) {
    if (s === 'Clear') return '#16A34A';
    if (s === 'Moderate') return '#D97706';
    if (s === 'Heavy') return '#EA580C';
    return '#DC2626';
}

function statusBg(s) {
    if (s === 'Clear') return '#ECFDF5';
    if (s === 'Moderate') return '#FFFBEB';
    if (s === 'Heavy') return '#FFF7ED';
    return '#FEF2F2';
}

function SkeletonCard() {
    return (
        <div style={{ padding: '14px', background: '#FEFCE8', border: '1px solid #FEF08A', borderRadius: '14px' }}>
            <div className="skeleton" style={{ height: '14px', width: '60%', marginBottom: '10px' }} />
            <div className="skeleton" style={{ height: '6px', width: '100%', marginBottom: '8px' }} />
            <div className="skeleton" style={{ height: '11px', width: '80%' }} />
        </div>
    );
}

const FALLBACK_ROUTES = [
    { id: 1, route: "Haridwar → Rishikesh", status: "Moderate", delay: "15 min", congestion: 45, note: "Weekend traffic, clear by noon" },
    { id: 2, route: "Rishikesh → Tehri Dam", status: "Clear", delay: "0 min", congestion: 15, note: "Good road conditions" },
    { id: 3, route: "Dehradun → Mussoorie", status: "Heavy", delay: "45 min", congestion: 78, note: "Library Chowk bottleneck" },
    { id: 4, route: "Nainital → Bhimtal", status: "Jammed", delay: "1.5 hr", congestion: 92, note: "Weekend overflow, avoid till evening" },
    { id: 5, route: "Haldwani → Nainital", status: "Heavy", delay: "40 min", congestion: 75, note: "Kathgodam road heavily congested" },
    { id: 6, route: "Dehradun → Lansdowne", status: "Clear", delay: "0 min", congestion: 12, note: "Smooth run via Kotdwar" },
    { id: 7, route: "Rishikesh → Chopta", status: "Moderate", delay: "20 min", congestion: 35, note: "Some construction near Ukhimath" },
    { id: 8, route: "Almora → Binsar", status: "Clear", delay: "0 min", congestion: 8, note: "Excellent condition, barely any traffic" },
    { id: 9, route: "Kausani → Bageshwar", status: "Clear", delay: "0 min", congestion: 10, note: "Scenic mountain road, relaxed drive" },
    { id: 10, route: "Chakrata → Vikas Nagar", status: "Clear", delay: "0 min", congestion: 5, note: "Almost no traffic — perfectly peaceful" },
];

export default function TrafficTab() {
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [selectedRoute, setSelectedRoute] = useState(null);

    useEffect(() => {
        const fetchTraffic = async () => {
            try {
                setLoading(true);
                const res = await fetch('/api/traffic');
                if (!res.ok) throw new Error('Failed');
                const data = await res.json();
                setRoutes(Array.isArray(data) ? data : []);
                setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
                setError(null);
            } catch {
                setError('Could not load live traffic. Showing cached data.');
                setRoutes(FALLBACK_ROUTES);
            } finally {
                setLoading(false);
            }
        };
        fetchTraffic();
    }, []);

    const clearCount = routes.filter(r => r.status === 'Clear').length;
    const congestedCount = routes.filter(r => r.status !== 'Clear').length;
    const avgCongestion = routes.length > 0
        ? Math.round(routes.reduce((a, r) => a + r.congestion, 0) / routes.length)
        : 0;

    // Categorised quick-filter
    const clearRoutes = routes.filter(r => r.status === 'Clear');
    const heavyRoutes = routes.filter(r => r.status === 'Heavy' || r.status === 'Jammed');

    return (
        <div style={{ padding: '32px 40px' }}>
            {/* Page Title */}
            <h1 style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '34px', fontWeight: 700, color: '#1C1917',
                marginBottom: '8px',
            }}>🚦 Live Traffic Status</h1>
            <p style={{ fontSize: '14px', color: '#78716C', marginBottom: '32px', lineHeight: 1.7 }}>
                Real-time congestion data for major Uttarakhand routes.
                {lastUpdated && <span style={{ color: '#A8A29E' }}> · Updated at {lastUpdated}</span>}
                <br /><span style={{ fontSize: '12px', color: '#A8A29E' }}>💡 Click any route card for full details & navigation</span>
            </p>

            {error && (
                <div style={{
                    background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '10px',
                    padding: '10px 14px', marginBottom: '20px', fontSize: '13px',
                    color: '#C2410C', display: 'flex', gap: '8px', alignItems: 'center',
                }} className="fade-in">
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Stats Grid — 4 columns */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }} className="stats-grid-4">
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} style={{ borderRadius: '14px', padding: '20px', background: '#FEFCE8', border: '1px solid #FEF08A' }}>
                            <div className="skeleton" style={{ height: '20px', width: '30%', marginBottom: '10px' }} />
                            <div className="skeleton" style={{ height: '28px', width: '50%', marginBottom: '8px' }} />
                            <div className="skeleton" style={{ height: '12px', width: '70%' }} />
                        </div>
                    ))
                ) : (
                    [
                        { emoji: '✅', label: 'Roads Clear', value: clearCount, color: '#16A34A', bg: '#ECFDF5', border: '#BBF7D0', action: () => { if (clearRoutes[0]) setSelectedRoute(clearRoutes[0]); } },
                        { emoji: '🚦', label: 'Congested', value: congestedCount, color: '#DC2626', bg: '#FEF2F2', border: '#FECACA', action: () => { if (heavyRoutes[0]) setSelectedRoute(heavyRoutes[0]); } },
                        { emoji: '📊', label: 'Avg Congestion', value: `${avgCongestion}%`, color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', action: null },
                        { emoji: '⏰', label: 'Best Visit Time', value: '6–9 AM', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', action: null },
                    ].map(stat => (
                        <div key={stat.label} className="fade-up"
                            onClick={stat.action || undefined}
                            style={{
                                background: stat.bg, border: `1px solid ${stat.border}`,
                                borderTop: `4px solid ${stat.color}`,
                                borderRadius: '14px', padding: '20px 16px',
                                boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                                cursor: stat.action ? 'pointer' : 'default',
                                transition: 'transform 0.15s ease',
                            }}
                            onMouseEnter={e => { if (stat.action) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{stat.emoji}</div>
                            <div style={{ fontSize: '26px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
                            <div style={{ fontSize: '12px', color: '#78716C', marginTop: '4px' }}>{stat.label}</div>
                            {stat.action && <div style={{ fontSize: '10px', color: stat.color, marginTop: '4px' }}>Click to see →</div>}
                        </div>
                    ))
                )}
            </div>

            {/* Best Time info */}
            <div style={{
                background: 'linear-gradient(135deg, #FEFCE8, #FFFBF0)',
                border: '1px solid #FEF08A', borderRadius: '14px',
                padding: '18px 20px', marginBottom: '32px',
                display: 'flex', gap: '14px', alignItems: 'flex-start',
            }}>
                <span style={{ fontSize: '28px' }}>⏰</span>
                <div>
                    <div style={{ fontWeight: 700, fontSize: '16px', color: '#1C1917', marginBottom: '4px' }}>
                        Best time to visit popular spots today: <span style={{ color: '#D97706' }}>6–9 AM</span>
                    </div>
                    <div style={{ fontSize: '13px', color: '#78716C', lineHeight: 1.6 }}>
                        Crowd data is simulated for reference. Always verify local conditions before travel.
                    </div>
                </div>
            </div>

            {/* Route Cards — 2 columns — CLICKABLE */}
            <h2 style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '24px', fontWeight: 700, color: '#1C1917', marginBottom: '16px',
            }}>🛣️ Route Status <span style={{ fontSize: '14px', color: '#A8A29E', fontFamily: "'Outfit', sans-serif", fontWeight: 400 }}>— tap for full details</span></h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }} className="routes-grid">
                {loading
                    ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                    : routes.map((route, i) => {
                        const color = statusColor(route.status);
                        const bg = statusBg(route.status);
                        return (
                            <div key={route.id} className="fade-up"
                                onClick={() => setSelectedRoute(route)}
                                style={{
                                    padding: '16px 18px',
                                    background: '#FEFCE8', border: '1px solid #FEF08A',
                                    borderLeft: `4px solid ${color}`,
                                    borderRadius: '14px', boxShadow: '0 2px 12px rgba(234,179,8,0.08)',
                                    animationDelay: `${i * 40}ms`,
                                    cursor: 'pointer',
                                    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(234,179,8,0.18)'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(234,179,8,0.08)'; }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#1C1917' }}>🛣️ {route.route}</div>
                                    <span style={{
                                        fontSize: '11px', fontWeight: 700, color,
                                        background: bg, padding: '3px 10px',
                                        borderRadius: '99px', border: `1px solid ${color}30`,
                                    }}>{route.status}</span>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: '#F5F5F4', borderRadius: '99px', overflow: 'hidden', marginBottom: '8px' }}>
                                    <div style={{ width: `${route.congestion}%`, height: '100%', background: color, borderRadius: '99px', transition: 'width 0.6s ease' }} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#78716C' }}>
                                    <span>{route.note}</span>
                                    <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        {route.delay !== '0 min' && (
                                            <span style={{ color, fontWeight: 600 }}>+{route.delay}</span>
                                        )}
                                        <span style={{ color: '#A8A29E', fontSize: '10px' }}>Details →</span>
                                    </span>
                                </div>
                            </div>
                        );
                    })
                }
            </div>

            {selectedRoute && (
                <RouteDetailModal route={selectedRoute} onClose={() => setSelectedRoute(null)} />
            )}
        </div>
    );
}
