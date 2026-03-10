import React from 'react';

const TABS = [
    { id: 'map', label: 'Map Explorer', emoji: '🗺️' },
    { id: 'discover', label: 'Discover Places', emoji: '🧭' },
    { id: 'sacred', label: 'Spiritual', emoji: '🛕' },
    { id: 'traffic', label: 'Live Traffic', emoji: '🚦' },
    { id: 'eats', label: 'Eats & Stay', emoji: '🍴' },
    { id: 'ai', label: 'AI Guide', emoji: '✨' },
];

export default function Sidebar({
    activeTab, onTabChange,
    locationStatus, coordsDisplay, radius, onRadiusChange, gemsCount, avoidCount,
}) {
    return (
        <aside className="sidebar">
            {/* Vertical Tab Navigation */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '28px' }}>
                {TABS.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`sidebar-tab ${isActive ? 'sidebar-tab--active' : ''}`}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                borderRadius: '10px',
                                border: 'none',
                                background: isActive
                                    ? '#FACC15'
                                    : 'transparent',
                                color: isActive ? '#1C1917' : '#78716C',
                                fontWeight: isActive ? 700 : 500,
                                fontSize: '14px',
                                fontFamily: "'Outfit', sans-serif",
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.2s ease',
                                boxShadow: isActive ? '0 2px 8px rgba(234,179,8,0.35)' : 'none',
                                letterSpacing: isActive ? '-0.1px' : '0',
                            }}
                            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#FEF9C3'; }}
                            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                        >
                            <span style={{ fontSize: '20px', lineHeight: 1, flexShrink: 0 }}>{tab.emoji}</span>
                            <span className="sidebar-tab-label">{tab.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Info Card */}
            <div className="sidebar-info-card" style={{
                background: 'white',
                border: '1.5px solid #FEF08A',
                borderRadius: '14px',
                padding: '16px',
                boxShadow: '0 4px 16px rgba(234,179,8,0.1)',
            }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#78716C', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '12px' }}>
                    Live Snapshot
                </div>

                {[
                    {
                        icon: locationStatus === 'found' ? '📍' : '🔵',
                        label: locationStatus === 'found' ? 'Location Active' : 'Using Default Location',
                        value: locationStatus === 'found' && coordsDisplay ? coordsDisplay : 'Uttarakhand Centre',
                        color: locationStatus === 'found' ? '#16A34A' : '#78716C',
                    },
                    {
                        icon: '🚗',
                        label: 'Global Search Radius',
                        value: (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                                <input type="range" min={10} max={300} step={10} value={radius} onChange={e => onRadiusChange(Number(e.target.value))}
                                    style={{ width: '100%', accentColor: '#D97706', cursor: 'pointer' }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#A8A29E' }}>
                                    <span>10km</span><span style={{ fontWeight: 700, color: '#D97706' }}>{radius} km</span><span>300km</span>
                                </div>
                            </div>
                        ),
                        color: '#D97706',
                    },
                    {
                        icon: '🔮',
                        label: 'Hidden Gems Nearby',
                        value: `${gemsCount} places`,
                        color: '#16A34A',
                    },
                    {
                        icon: '⚠️',
                        label: 'Currently Overcrowded',
                        value: `${avoidCount} to avoid`,
                        color: '#DC2626',
                    },
                ].map(item => (
                    <div key={item.label} style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '8px 0',
                        borderBottom: '1px solid #FEF9C3',
                    }}>
                        <span style={{ fontSize: '16px', lineHeight: 1, marginTop: '1px', flexShrink: 0 }}>{item.icon}</span>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '11px', color: '#A8A29E', marginBottom: '1px' }}>{item.label}</div>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: item.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {item.value}
                            </div>
                        </div>
                    </div>
                ))}

                {/* Branding */}
                <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '10px', color: '#A8A29E', letterSpacing: '0.5px' }}>
                    Powered by <span style={{ color: '#EAB308', fontWeight: 700 }}>Claude AI</span>
                </div>
            </div>
        </aside>
    );
}
