import React, { useState, useMemo } from 'react';
import { PLACES } from '../constants/places';
import PlaceCard from './PlaceCard';
import PlaceDetailModal from './PlaceDetailModal';
import { haversine } from '../utils/haversine';

export default function DiscoverTab({ centerCoords, globalSearch, globalRadius }) {
    const [selectedPlace, setSelectedPlace] = useState(null);

    // Filters
    const [category, setCategory] = useState('All');
    const [maxCrowd, setMaxCrowd] = useState(100);
    const gems = PLACES.filter(p => !p.avoid && p.tag !== 'Avoid Now');
    const avoidCount = PLACES.filter(p => p.avoid || p.tag === 'Avoid Now').length;
    const top3 = [...gems].sort((a, b) => a.crowd - b.crowd).slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];

    const filteredPlaces = useMemo(() => {
        return PLACES.map(p => ({
            ...p,
            distance: haversine(centerCoords[0], centerCoords[1], p.lat, p.lng)
        })).filter(p => {
            if (p.crowd > maxCrowd) return false;
            if (p.distance > globalRadius) return false;
            if (category !== 'All') {
                const c = category.toLowerCase();
                const v = p.vibe.toLowerCase();
                const t = p.tag.toLowerCase();
                if (!v.includes(c) && !t.includes(c)) return false;
            }
            if (globalSearch) {
                const term = globalSearch.toLowerCase();
                if (!p.name.toLowerCase().includes(term) && !p.vibe.toLowerCase().includes(term)) return false;
            }
            return true;
        }).sort((a, b) => a.distance - b.distance);
    }, [category, maxCrowd, globalRadius, globalSearch, centerCoords]);

    return (
        <div style={{ padding: '32px 40px' }}>
            {/* Hero Banner */}
            <div style={{
                padding: '40px 44px',
                background: 'linear-gradient(135deg, #FFFBF0, #FEF9C3)',
                borderRadius: '20px',
                border: '1px solid #FEF08A',
                boxShadow: '0 4px 24px rgba(234,179,8,0.12)',
                marginBottom: '40px',
            }}>
                <h1 style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '38px', fontWeight: 700, color: '#1C1917',
                    marginBottom: '10px', lineHeight: 1.2,
                }}>
                    Discover the Real <span style={{ color: '#EAB308' }}>Uttarakhand</span>
                </h1>
                <p style={{ fontSize: '15px', color: '#78716C', marginBottom: '24px', lineHeight: 1.7, maxWidth: '560px' }}>
                    Skip the crowds. Find hidden gems that most tourists never see — ranked in real-time by crowd levels.
                    <br /><span style={{ fontSize: '13px', color: '#A8A29E' }}>💡 Click any place card for photos, details, and directions</span>
                </p>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    {[
                        { emoji: '🔮', label: 'Hidden Gems', value: `${gems.filter(p => p.tag === 'Hidden Gem' || p.tag === 'Secret Spot').length} ` },
                        { emoji: '⚠️', label: 'Avoid Now', value: `${avoidCount} ` },
                        { emoji: '📍', label: 'Total Places', value: `${PLACES.length} ` },
                        { emoji: '🌿', label: 'Low Crowd (<35%)', value: `${gems.filter(p => p.crowd < 35).length} ` },
                    ].map(stat => (
                        <div key={stat.label} style={{
                            background: 'white', borderRadius: '12px',
                            border: '1px solid #FEF08A', padding: '12px 18px',
                            display: 'flex', alignItems: 'center', gap: '10px',
                            boxShadow: '0 2px 10px rgba(234,179,8,0.1)',
                        }}>
                            <span style={{ fontSize: '22px' }}>{stat.emoji}</span>
                            <div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#1C1917' }}>{stat.value}</div>
                                <div style={{ fontSize: '11px', color: '#A8A29E' }}>{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Top 3 Least Crowded */}
            <div style={{ marginBottom: '40px' }}>
                <h2 style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '28px', fontWeight: 700, color: '#1C1917', marginBottom: '20px',
                }}>🏆 Top 3 Least Crowded Right Now</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }} className="top3-grid">
                    {top3.map((place, i) => (
                        <div key={place.id}
                            onClick={() => setSelectedPlace(place)}
                            style={{
                                background: i === 0 ? 'linear-gradient(135deg, #FEFCE8, #FEF9C3)' : '#FEFCE8',
                                borderRadius: '16px',
                                border: i === 0 ? '2px solid #FACC15' : '1px solid #FEF08A',
                                padding: '24px 20px',
                                position: 'relative',
                                boxShadow: i === 0 ? '0 8px 28px rgba(234,179,8,0.22)' : '0 2px 12px rgba(234,179,8,0.1)',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 36px rgba(234,179,8,0.28)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = i === 0 ? '0 8px 28px rgba(234,179,8,0.22)' : '0 2px 12px rgba(234,179,8,0.1)'; }}
                        >
                            <div style={{
                                position: 'absolute', top: '-14px', left: '50%',
                                transform: 'translateX(-50%)', fontSize: '26px',
                            }}>{medals[i]}</div>
                            <div style={{ marginTop: '12px' }}>
                                <div style={{ fontSize: '36px', marginBottom: '8px' }}>{place.emoji}</div>
                                <div style={{ fontWeight: 700, fontSize: '15px', color: '#1C1917', marginBottom: '6px', lineHeight: 1.3 }}>
                                    {place.name}
                                </div>
                                <div style={{ fontSize: '11px', color: '#78716C', marginBottom: '14px' }}>{place.vibe}</div>
                                <div style={{ fontSize: '30px', fontWeight: 800, color: '#16A34A', lineHeight: 1 }}>{place.crowd}%</div>
                                <div style={{ fontSize: '11px', color: '#A8A29E', marginBottom: '12px' }}>crowd level</div>
                                <div style={{
                                    display: 'inline-block', fontSize: '11px', fontWeight: 700,
                                    background: '#ECFDF5', color: '#16A34A', padding: '4px 12px',
                                    borderRadius: '99px', border: '1px solid #BBF7D0',
                                }}>{place.tag}</div>
                            </div>
                            <div style={{ marginTop: '12px', fontSize: '11px', color: '#A8A29E' }}>Click to see photos →</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Advanced Filters */}
            <div style={{
                background: '#FEFCE8', border: '1px solid #FEF08A', borderRadius: '16px',
                padding: '20px 24px', marginBottom: '32px', display: 'flex', gap: '20px', flexWrap: 'wrap',
                alignItems: 'center', boxShadow: '0 2px 10px rgba(234,179,8,0.06)'
            }}>
                <div style={{ flex: '1 1 200px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '6px' }}>📍 Category Explorer</div>
                    <select value={category} onChange={e => setCategory(e.target.value)} style={{
                        width: '100%', padding: '10px 14px', borderRadius: '10px',
                        border: '1.5px solid #FDE047', background: 'white',
                        fontFamily: "'Outfit', sans-serif", fontSize: '14px', color: '#1C1917', outline: 'none'
                    }}>
                        <option value="All">🌍 All Categories</option>
                        <option value="Hidden Gem">💎 Hidden Gems</option>
                        <option value="Secret Spot">🤫 Secret Spots</option>
                        <option value="Underrated">✨ Underrated</option>
                        <option value="Forest">🌲 Forest & Nature</option>
                        <option value="Lake">💧 Lakes & Rivers</option>
                        <option value="Spiritual">🛕 Spiritual & Temples</option>
                    </select>
                </div>

                <div style={{ flex: '1 1 200px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '6px' }}>👥 Max Crowd Level: {maxCrowd}%</div>
                    <input type="range" min={10} max={100} step={5} value={maxCrowd} onChange={e => setMaxCrowd(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#FACC15', cursor: 'pointer', marginTop: '6px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#A8A29E', marginTop: '2px' }}>
                        <span>Empty (10%)</span><span>Packed (100%)</span>
                    </div>
                </div>
            </div>

            {/* All Place Cards Grid */}
            <div>
                <h2 style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '28px', fontWeight: 700, color: '#1C1917', marginBottom: '20px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'
                }}>
                    <span>🗺️ Filtered Destinations</span>
                    <span style={{ fontSize: '14px', fontFamily: "'Outfit', sans-serif", color: '#A8A29E', fontWeight: 500 }}>
                        Showing {filteredPlaces.length} places
                    </span>
                </h2>
                {filteredPlaces.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', background: '#FEFCE8', borderRadius: '16px', border: '1px dashed #FDE047' }}>
                        <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔍</div>
                        <div style={{ fontSize: '16px', fontWeight: 600, color: '#1C1917' }}>No places found</div>
                        <div style={{ fontSize: '14px', color: '#78716C', marginTop: '4px' }}>Try widening your radius or increasing the max crowd limit.</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }} className="places-grid">
                        {filteredPlaces.map((place, i) => (
                            <PlaceCard key={place.id} place={place} animDelay={i * 40} onClick={setSelectedPlace} />
                        ))}
                    </div>
                )}
            </div>

            {selectedPlace && (
                <PlaceDetailModal place={selectedPlace} onClose={() => setSelectedPlace(null)} />
            )}
        </div>
    );
}
