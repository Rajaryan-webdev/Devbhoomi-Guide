import React from 'react';

const TABS = [
    { id: 'map', label: 'Map', emoji: '🗺️' },
    { id: 'discover', label: 'Discover', emoji: '🧭' },
    { id: 'traffic', label: 'Traffic', emoji: '🚦' },
    { id: 'eats', label: 'Eats', emoji: '🍴' },
    { id: 'ai', label: 'AI Guide', emoji: '✨' },
];

export default function TabBar({ activeTab, onTabChange }) {
    return (
        <nav style={{
            position: 'sticky',
            top: '60px',
            zIndex: 999,
            background: '#FFFFFF',
            borderBottom: '1px solid #FEF08A',
            display: 'flex',
            overflowX: 'auto',
            scrollbarWidth: 'none',
        }}>
            {TABS.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        style={{
                            flex: 1,
                            minWidth: '70px',
                            padding: '10px 4px 8px',
                            border: 'none',
                            background: isActive ? '#FFFBF0' : 'transparent',
                            borderBottom: isActive ? '3px solid #FACC15' : '3px solid transparent',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '2px',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <span style={{ fontSize: '18px', lineHeight: 1 }}>{tab.emoji}</span>
                        <span style={{
                            fontSize: '10px',
                            fontWeight: isActive ? 700 : 500,
                            color: isActive ? '#D97706' : '#78716C',
                            letterSpacing: '0.3px',
                            fontFamily: "'Outfit', sans-serif",
                        }}>{tab.label}</span>
                    </button>
                );
            })}
        </nav>
    );
}
