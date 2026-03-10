import React from 'react';
import CrowdBar, { crowdColor } from './CrowdBar';

const TAG_COLORS = {
    'Hidden Gem': { bg: '#ECFDF5', color: '#16A34A', border: '#BBF7D0' },
    'Secret Spot': { bg: '#F0FDF4', color: '#15803D', border: '#86EFAC' },
    'Underrated': { bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
    'Avoid Now': { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
    'Busy': { bg: '#FFFBEB', color: '#D97706', border: '#FDE68A' },
};

export default function PlaceCard({ place, style = {}, animDelay = 0, onClick }) {
    const tagStyle = TAG_COLORS[place.tag] || TAG_COLORS['Underrated'];
    const isAvoid = place.avoid || place.tag === 'Avoid Now';

    return (
        <div
            className="fade-up"
            onClick={() => onClick && onClick(place)}
            style={{
                background: isAvoid ? '#FFF8F8' : '#FEFCE8',
                border: `1px solid ${isAvoid ? '#FECACA' : '#FEF08A'}`,
                borderRadius: '16px',
                padding: '16px',
                boxShadow: `0 4px 20px ${isAvoid ? 'rgba(220,38,38,0.08)' : 'rgba(234,179,8,0.12)'}`,
                animationDelay: `${animDelay}ms`,
                cursor: onClick ? 'pointer' : 'default',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                position: 'relative',
                ...style,
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 8px 28px ${isAvoid ? 'rgba(220,38,38,0.14)' : 'rgba(234,179,8,0.22)'}`;
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = `0 4px 20px ${isAvoid ? 'rgba(220,38,38,0.08)' : 'rgba(234,179,8,0.12)'}`;
            }}
        >
            {/* Tag pill */}
            <span style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: tagStyle.bg,
                color: tagStyle.color,
                border: `1px solid ${tagStyle.border}`,
                fontSize: '10px',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '99px',
                letterSpacing: '0.3px',
            }}>{place.tag}</span>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', paddingRight: '80px', marginBottom: '10px' }}>
                <div style={{
                    fontSize: '32px',
                    width: '48px',
                    height: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#FFFBF0',
                    borderRadius: '12px',
                    border: '1px solid #FEF08A',
                    flexShrink: 0,
                }}>{place.emoji}</div>
                <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: '#1C1917', marginBottom: '2px' }}>{place.name}</div>
                    <div style={{ fontSize: '12px', color: '#78716C' }}>{place.vibe}</div>
                </div>
            </div>

            {/* Description */}
            <p style={{ fontSize: '12px', color: '#78716C', marginBottom: '12px', lineHeight: 1.5 }}>{place.desc}</p>

            {/* Crowd bar */}
            <CrowdBar crowd={place.crowd} />

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '12px' }}>
                <span style={{ color: '#A8A29E' }}>{'★'.repeat(Math.round(place.rating))} <span style={{ color: '#78716C', fontWeight: 600 }}>{place.rating}</span></span>
                <span style={{
                    fontWeight: 600,
                    color: place.traffic === 'Jammed' ? '#DC2626' : place.traffic === 'Heavy' ? '#D97706' : '#16A34A',
                }}>🚗 {place.traffic}</span>
            </div>
        </div>
    );
}
