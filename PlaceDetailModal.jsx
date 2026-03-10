import React, { useState, useEffect } from 'react';
import { crowdColor } from './CrowdBar';
import { getMountainPhoto } from '../utils/photos';
import { useWikiImages } from '../hooks/useWikiImages';

export default function PlaceDetailModal({ place, onClose }) {
    const [activePhoto, setActivePhoto] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setActivePhoto(0);
        setLoaded(false);
        const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [place, onClose]);

    if (!place) return null;

    const { images: photos, loading: photosLoading } = useWikiImages(
        place.name,
        5,
        (i) => getMountainPhoto(place.id + i)
    );
    const crowd = place.crowd;
    const color = crowdColor(crowd);

    const bestTime = place.bestTime ||
        (crowd < 30 ? 'Anytime — very peaceful!' :
            crowd < 60 ? '6 AM – 9 AM or after 4 PM' :
                'Visit early morning (6–8 AM) to beat crowds');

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
                    maxWidth: '680px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
                    fontFamily: "'Outfit', sans-serif",
                    animation: 'slideUp 0.25s ease',
                }}
            >
                {/* ── Hero Photo Carousel ── */}
                <div style={{ position: 'relative', height: '280px', background: '#F9F6EE', borderRadius: '24px 24px 0 0', overflow: 'hidden' }}>
                    <img
                        key={activePhoto}
                        src={photos[activePhoto]}
                        alt={place.name}
                        onLoad={() => setLoaded(true)}
                        onError={e => { e.target.src = getMountainPhoto(place.id + activePhoto + 99); }}
                        style={{
                            width: '100%', height: '100%', objectFit: 'cover',
                            transition: 'opacity 0.3s ease',
                            opacity: loaded ? 1 : 0,
                        }}
                    />
                    {!loaded && !photosLoading && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: '#FEFCE8', fontSize: '40px',
                        }}>{photosLoading ? '⏳' : place.emoji}</div>
                    )}

                    {/* Photo navigation arrows */}
                    {photos.map((_, i) => i !== activePhoto).includes(true) && (
                        <>
                            <button onClick={() => { setLoaded(false); setActivePhoto(p => (p - 1 + photos.length) % photos.length); }}
                                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '18px', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>‹</button>
                            <button onClick={() => { setLoaded(false); setActivePhoto(p => (p + 1) % photos.length); }}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '18px', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>›</button>
                        </>
                    )}

                    {/* Photo dots */}
                    <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                        {photos.map((_, i) => (
                            <button key={i} onClick={() => { setLoaded(false); setActivePhoto(i); }}
                                style={{ width: i === activePhoto ? '20px' : '8px', height: '8px', borderRadius: '99px', background: i === activePhoto ? '#FACC15' : 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', transition: 'all 0.2s ease', padding: 0 }} />
                        ))}
                    </div>

                    {/* Close button */}
                    <button onClick={onClose} style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>×</button>

                    {/* Tag pill */}
                    <span style={{ position: 'absolute', top: '12px', left: '12px', background: '#FACC15', color: '#1C1917', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px' }}>
                        {place.emoji} {place.tag}
                    </span>
                </div>

                {/* ── Thumbnail row ── */}
                <div style={{ display: 'flex', gap: '8px', padding: '12px 20px 0', overflowX: 'auto', scrollbarWidth: 'none' }}>
                    {photos.map((url, i) => (
                        <img key={i} src={url} alt=""
                            onClick={() => { setLoaded(false); setActivePhoto(i); }}
                            style={{ width: '80px', height: '54px', objectFit: 'cover', borderRadius: '10px', cursor: 'pointer', flexShrink: 0, border: i === activePhoto ? '2.5px solid #FACC15' : '2px solid transparent', opacity: i === activePhoto ? 1 : 0.7, transition: 'all 0.15s' }} />
                    ))}
                </div>

                {/* ── Body ── */}
                <div style={{ padding: '20px 24px 28px' }}>
                    <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', fontWeight: 700, color: '#1C1917', marginBottom: '4px' }}>
                        {place.name}
                    </h2>
                    <p style={{ fontSize: '13px', color: '#78716C', marginBottom: '16px' }}>{place.vibe}</p>
                    <p style={{ fontSize: '14px', color: '#57534E', lineHeight: 1.7, marginBottom: '20px' }}>{place.desc}</p>

                    {/* Stats row */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
                        {[
                            { label: 'Crowd', value: `${crowd}%`, color, bg: `${color}18` },
                            { label: 'Rating', value: `★ ${place.rating}`, color: '#D97706', bg: '#FFFBEB' },
                            { label: 'Traffic', value: place.traffic, color: place.traffic === 'Jammed' ? '#DC2626' : place.traffic === 'Heavy' ? '#D97706' : '#16A34A', bg: '#F0FDF4' },
                        ].map(s => (
                            <div key={s.label} style={{ background: s.bg, borderRadius: '12px', padding: '10px 16px', textAlign: 'center', minWidth: '90px' }}>
                                <div style={{ fontSize: '16px', fontWeight: 800, color: s.color }}>{s.value}</div>
                                <div style={{ fontSize: '11px', color: '#A8A29E', marginTop: '2px' }}>{s.label}</div>
                            </div>
                        ))}
                        {place.distance != null && (
                            <div style={{ background: '#F0F9FF', borderRadius: '12px', padding: '10px 16px', textAlign: 'center', minWidth: '90px' }}>
                                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0369A1' }}>{typeof place.distance === 'number' ? `${place.distance.toFixed(1)} km` : place.distance}</div>
                                <div style={{ fontSize: '11px', color: '#A8A29E', marginTop: '2px' }}>from you</div>
                            </div>
                        )}
                    </div>

                    {/* Best time info */}
                    <div style={{ background: '#FEFCE8', border: '1px solid #FEF08A', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '20px' }}>⏰</span>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '13px', color: '#1C1917', marginBottom: '2px' }}>Best Time to Visit</div>
                            <div style={{ fontSize: '13px', color: '#78716C' }}>{bestTime}</div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                            target="_blank" rel="noreferrer"
                            style={{ flex: 1, display: 'block', textAlign: 'center', padding: '12px', background: 'linear-gradient(135deg,#FACC15,#F59E0B)', color: '#1C1917', fontWeight: 700, fontSize: '14px', borderRadius: '12px', textDecoration: 'none' }}>
                            🗺️ Get Directions
                        </a>
                        <a href={`https://www.google.com/search?q=${encodeURIComponent(place.name + ' Uttarakhand')}`}
                            target="_blank" rel="noreferrer"
                            style={{ flex: 1, display: 'block', textAlign: 'center', padding: '12px', background: '#F5F5F4', color: '#1C1917', fontWeight: 700, fontSize: '14px', borderRadius: '12px', textDecoration: 'none' }}>
                            🔍 Learn More
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
