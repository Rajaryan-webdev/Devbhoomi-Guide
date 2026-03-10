import React, { useState } from 'react';
import { PLACES } from '../constants/places';
import PlaceCard from './PlaceCard';
import PlaceDetailModal from './PlaceDetailModal';

export default function TemplesTab() {
    const [selectedPlace, setSelectedPlace] = useState(null);

    // Filter places that have a spiritual/temple vibe or emoji
    const temples = PLACES.filter(p =>
        p.name.includes('Temple') ||
        p.name.includes('Mahadev') ||
        p.name.includes('Ghat') ||
        p.name.includes('Dham') ||
        p.vibe.includes('Spiritual') ||
        ['🛕', '🙏', '🔱', '🔥', '🕉️', '⛪'].includes(p.emoji)
    );

    const lowestCrowd = [...temples].sort((a, b) => a.crowd - b.crowd).slice(0, 3);

    return (
        <div style={{ padding: '32px 40px' }}>
            {/* Hero Banner */}
            <div style={{
                padding: '40px 44px',
                background: 'linear-gradient(135deg, #FFF1F2, #FFE4E6)',
                borderRadius: '20px',
                border: '1px solid #FECDD3',
                boxShadow: '0 4px 24px rgba(225,29,72,0.08)',
                marginBottom: '40px',
            }}>
                <div style={{ fontSize: '38px', marginBottom: '16px' }}>🛕</div>
                <h1 style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '38px', fontWeight: 700, color: '#1C1917',
                    marginBottom: '10px', lineHeight: 1.2,
                }}>
                    Sacred <span style={{ color: '#E11D48' }}>Uttarakhand</span>
                </h1>
                <p style={{ fontSize: '15px', color: '#78716C', marginBottom: '24px', lineHeight: 1.7, maxWidth: '600px' }}>
                    Discover the spiritual heart of the Himalayas. Find peace at ancient shrines, mountain-top temples, and sacred rivers — away from the heavy pilgrim crowds.
                    <br /><span style={{ fontSize: '13px', color: '#A8A29E' }}>💡 Click any card to see photos, history, and exact locations</span>
                </p>

                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    {[
                        { emoji: '🕉️', label: 'Spiritual Sites', value: temples.length },
                        { emoji: '🕊️', label: 'Quiet Spots (<25% crowd)', value: temples.filter(t => t.crowd < 25).length },
                    ].map(stat => (
                        <div key={stat.label} style={{
                            background: 'white', borderRadius: '12px',
                            border: '1px solid #FECDD3', padding: '12px 18px',
                            display: 'flex', alignItems: 'center', gap: '10px',
                            boxShadow: '0 2px 10px rgba(225,29,72,0.06)',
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

            {/* Top 3 Most Peaceful */}
            <div style={{ marginBottom: '40px' }}>
                <h2 style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '28px', fontWeight: 700, color: '#1C1917', marginBottom: '20px',
                }}>🕊️ Most Peaceful Right Now</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                    {lowestCrowd.map((place, i) => (
                        <div key={place.id}
                            onClick={() => setSelectedPlace(place)}
                            style={{
                                background: 'white',
                                borderRadius: '16px',
                                border: '1px solid #E5E7EB',
                                borderTop: '4px solid #F43F5E',
                                padding: '24px 20px',
                                boxShadow: '0 2px 12px rgba(225,29,72,0.06)',
                                cursor: 'pointer',
                                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                display: 'flex', gap: '16px', alignItems: 'center',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(225,29,72,0.12)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(225,29,72,0.06)'; }}
                        >
                            <div style={{ fontSize: '42px', background: '#FFF1F2', width: '70px', height: '70px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {place.emoji}
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '16px', color: '#1C1917', marginBottom: '4px' }}>{place.name}</div>
                                <div style={{ fontSize: '13px', color: '#78716C', marginBottom: '8px' }}>{place.vibe}</div>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ fontSize: '11px', fontWeight: 700, background: '#ECFDF5', color: '#16A34A', padding: '3px 10px', borderRadius: '99px' }}>
                                        {place.crowd}% crowd
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* All Temples Grid */}
            <div>
                <h2 style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '28px', fontWeight: 700, color: '#1C1917', marginBottom: '20px',
                }}>✨ All Sacred Sites</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                    {temples.map((place, i) => (
                        <PlaceCard key={place.id} place={place} animDelay={i * 40} onClick={setSelectedPlace} />
                    ))}
                </div>
            </div>

            {/* Re-use PlaceDetailModal */}
            {selectedPlace && (
                <PlaceDetailModal place={selectedPlace} onClose={() => setSelectedPlace(null)} />
            )}
        </div>
    );
}
