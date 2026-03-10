import React from 'react';

export function crowdColor(pct) {
    if (pct < 35) return '#16A34A';
    if (pct < 65) return '#D97706';
    return '#DC2626';
}

export default function CrowdBar({ crowd, label = 'Crowd Level', showLabel = true }) {
    const color = crowdColor(crowd);
    return (
        <div style={{ width: '100%' }}>
            {showLabel && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#78716C', fontWeight: 500 }}>{label}</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color }}>{crowd}%</span>
                </div>
            )}
            <div style={{
                width: '100%',
                height: '6px',
                background: '#F5F5F4',
                borderRadius: '99px',
                overflow: 'hidden',
            }}>
                <div style={{
                    width: `${crowd}%`,
                    height: '100%',
                    background: color,
                    borderRadius: '99px',
                    transition: 'width 0.5s ease',
                }} />
            </div>
        </div>
    );
}
