import React, { useEffect } from 'react';

function statusColor(s) {
    if (s === 'Clear') return '#16A34A';
    if (s === 'Moderate') return '#D97706';
    if (s === 'Heavy') return '#EA580C';
    return '#DC2626';
}

const SAFE_HOURS = {
    Clear: 'Smooth all day',
    Moderate: '6–9 AM or after 6 PM',
    Heavy: 'Before 7 AM or after 7 PM',
    Jammed: 'Avoid — travel next day early morning',
};

export default function RouteDetailModal({ route, onClose }) {
    useEffect(() => {
        const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [onClose]);

    if (!route) return null;

    const color = statusColor(route.status);
    const [from, to] = route.route.split('→').map(s => s.trim());
    const mapsUrl = `https://www.google.com/maps/dir/${encodeURIComponent(from + ', Uttarakhand')}/${encodeURIComponent(to + ', Uttarakhand')}`;

    const tip = SAFE_HOURS[route.status] || 'Check conditions before travel';
    const avoidUntil = route.status === 'Jammed' ? 'Evening (after 7 PM)' :
        route.status === 'Heavy' ? 'Afternoon (3–6 PM hours worst)' :
            route.status === 'Moderate' ? 'Midday (11 AM–2 PM)' : null;

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed', inset: 0, zIndex: 1000,
                background: 'rgba(28,25,23,0.72)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '20px',
                backdropFilter: 'blur(6px)',
                animation: 'fadeIn 0.2s ease',
            }}
        >
            <div
                onClick={e => e.stopPropagation()}
                style={{
                    background: 'white',
                    borderRadius: '24px',
                    width: '100%',
                    maxWidth: '520px',
                    boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
                    fontFamily: "'Outfit', sans-serif",
                    overflow: 'hidden',
                    animation: 'slideUp 0.25s ease',
                }}
            >
                {/* Header */}
                <div style={{
                    padding: '28px 28px 20px',
                    background: `linear-gradient(135deg, ${color}18, ${color}08)`,
                    borderBottom: `3px solid ${color}`,
                    position: 'relative',
                }}>
                    <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', fontSize: '18px', cursor: 'pointer' }}>×</button>
                    <div style={{ fontSize: '13px', color: '#A8A29E', marginBottom: '4px' }}>🛣️ Route Status</div>
                    <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '24px', fontWeight: 700, color: '#1C1917', marginBottom: '12px', lineHeight: 1.3 }}>
                        {from} → {to}
                    </h2>
                    <span style={{ display: 'inline-block', background: color, color: 'white', fontSize: '13px', fontWeight: 700, padding: '5px 14px', borderRadius: '99px' }}>
                        {route.status}
                    </span>
                </div>

                {/* Body */}
                <div style={{ padding: '22px 28px 28px' }}>
                    {/* Congestion bar */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#78716C', marginBottom: '8px' }}>
                            <span>Congestion Level</span>
                            <span style={{ fontWeight: 700, color }}>{route.congestion}%</span>
                        </div>
                        <div style={{ height: '10px', background: '#F5F5F4', borderRadius: '99px', overflow: 'hidden' }}>
                            <div style={{ width: `${route.congestion}%`, height: '100%', background: `linear-gradient(90deg, ${color}99, ${color})`, borderRadius: '99px', transition: 'width 0.6s ease' }} />
                        </div>
                    </div>

                    {/* Info grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                        {[
                            { icon: '⏳', label: 'Current Delay', value: route.delay === '0 min' ? 'None ✅' : `+${route.delay}` },
                            { icon: '🕐', label: 'Best Travel Time', value: tip },
                        ].map(item => (
                            <div key={item.label} style={{ background: '#FEFCE8', border: '1px solid #FEF08A', borderRadius: '12px', padding: '14px' }}>
                                <div style={{ fontSize: '20px', marginBottom: '6px' }}>{item.icon}</div>
                                <div style={{ fontSize: '12px', color: '#A8A29E', marginBottom: '3px' }}>{item.label}</div>
                                <div style={{ fontWeight: 700, fontSize: '13px', color: '#1C1917' }}>{item.value}</div>
                            </div>
                        ))}
                    </div>

                    {/* Note */}
                    {route.note && (
                        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '14px', marginBottom: '20px', display: 'flex', gap: '10px' }}>
                            <span style={{ fontSize: '18px' }}>📋</span>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '12px', color: '#64748B', marginBottom: '3px' }}>Road Note</div>
                                <div style={{ fontSize: '13px', color: '#475569' }}>{route.note}</div>
                            </div>
                        </div>
                    )}

                    {/* Avoid until */}
                    {avoidUntil && (
                        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', padding: '12px 14px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <span style={{ fontSize: '18px' }}>⚠️</span>
                            <div style={{ fontSize: '13px', color: '#DC2626', fontWeight: 600 }}>Avoid until: <span style={{ fontWeight: 400 }}>{avoidUntil}</span></div>
                        </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <a href={mapsUrl} target="_blank" rel="noreferrer"
                            style={{ flex: 1, display: 'block', textAlign: 'center', padding: '12px', background: 'linear-gradient(135deg,#FACC15,#F59E0B)', color: '#1C1917', fontWeight: 700, fontSize: '14px', borderRadius: '12px', textDecoration: 'none' }}>
                            🗺️ Open in Maps
                        </a>
                        <button onClick={onClose} style={{ flex: 1, padding: '12px', background: '#F5F5F4', color: '#1C1917', fontWeight: 700, fontSize: '14px', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
