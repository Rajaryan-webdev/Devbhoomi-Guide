import React, { useState, useEffect, useMemo } from 'react';
import { PLACES } from '../constants/places';
import PlaceDetailModal from './PlaceDetailModal';
import { getCafePhoto, getHotelPhoto, getMountainPhoto } from '../utils/photos';
import { useScrapedImages } from '../hooks/useScrapedImages';
import { haversine } from '../utils/haversine';

// ── Helpers ────────────────────────────────────────────────────────────────
function crowdColor(c) { return c < 35 ? '#16A34A' : c < 65 ? '#D97706' : '#DC2626'; }
function crowdBg(c) { return c < 35 ? '#ECFDF5' : c < 65 ? '#FFFBEB' : '#FEF2F2'; }
function renderStars(rating = 0) {
    const full = Math.floor(rating);
    const n = Math.max(0, rating);
    return <span style={{ color: '#FACC15', fontSize: '13px', letterSpacing: '-1px' }}>{'★'.repeat(full)}{'☆'.repeat(5 - full)} <span style={{ color: '#78716C', fontWeight: 600, fontSize: '12px' }}>{n.toFixed(1)}</span></span>;
}
function photoUrl(type, idx) {
    if (type === 'cafe') return getCafePhoto(idx);
    if (type === 'hotel') return getHotelPhoto(idx);
    return getMountainPhoto(idx);
}

// ── Place Detail Modal for cafe/hotel ────────────────────────────────────
function EatsDetailModal({ item, type, onClose }) {
    const [imgLoaded, setImgLoaded] = useState(false);
    const [photoIdx, setPhotoIdx] = useState(0);

    useEffect(() => {
        setPhotoIdx(0); setImgLoaded(false);
        const h = e => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [item, onClose]);

    if (!item) return null;
    const { images: photos, loading } = useScrapedImages(
        `${item.name} ${item.location} Uttarakhand`,
        4,
        (i) => photoUrl(type, item.id * 7 + i)
    );

    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(28,25,23,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(6px)', animation: 'fadeIn 0.2s ease' }}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '24px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 80px rgba(0,0,0,0.4)', fontFamily: "'Outfit', sans-serif", animation: 'slideUp 0.25s ease' }}>
                {/* Photo Carousel */}
                <div style={{ position: 'relative', height: '240px', background: '#FEFCE8', borderRadius: '24px 24px 0 0', overflow: 'hidden' }}>
                    <img src={photos[photoIdx]} alt={item.name} onLoad={() => setImgLoaded(true)} onError={e => { e.target.src = photoUrl(type, item.id * 99); }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.3s' }} />
                    {(!imgLoaded && !loading) && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>{item.emoji}</div>}
                    {loading && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>⏳</div>}
                    <button onClick={() => { setImgLoaded(false); setPhotoIdx(p => (p - 1 + photos.length) % photos.length); }} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', fontSize: '16px', cursor: 'pointer' }}>‹</button>
                    <button onClick={() => { setImgLoaded(false); setPhotoIdx(p => (p + 1) % photos.length); }} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', fontSize: '16px', cursor: 'pointer' }}>›</button>
                    <button onClick={onClose} style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', fontSize: '18px', cursor: 'pointer' }}>×</button>
                    <div style={{ position: 'absolute', bottom: '8px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '5px' }}>
                        {photos.map((_, i) => <button key={i} onClick={() => { setImgLoaded(false); setPhotoIdx(i); }} style={{ width: i === photoIdx ? '16px' : '6px', height: '6px', borderRadius: '99px', background: i === photoIdx ? '#FACC15' : 'rgba(255,255,255,0.8)', border: 'none', cursor: 'pointer', padding: 0, transition: 'all 0.2s' }} />)}
                    </div>
                    <span style={{ position: 'absolute', top: '10px', left: '10px', background: type === 'cafe' ? '#FACC15' : '#E0F2FE', color: '#1C1917', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '99px' }}>
                        {type === 'cafe' ? '☕ Café' : '🏨 Hotel'}
                    </span>
                </div>

                {/* Body */}
                <div style={{ padding: '20px 24px 24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '22px', fontWeight: 700, color: '#1C1917' }}>{item.emoji} {item.name}</h2>
                        {type === 'hotel' && <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 800, fontSize: '20px', color: '#1C1917' }}>₹{item.pricePerNight?.toLocaleString('en-IN')}</div><div style={{ fontSize: '10px', color: '#A8A29E' }}>per night</div></div>}
                        {type === 'cafe' && <div style={{ fontWeight: 700, fontSize: '16px', color: '#D97706' }}>{item.priceRange}</div>}
                    </div>
                    <div style={{ fontSize: '12px', color: '#A8A29E', marginBottom: '12px' }}>{item.location} {item.distance ? `· ${item.distance} ` : ''}</div>
                    {type === 'cafe' && item.specialty && <p style={{ fontSize: '14px', color: '#57534E', marginBottom: '12px' }}>🍽️ {item.specialty}</p>}
                    {type === 'hotel' && item.highlight && <p style={{ fontSize: '14px', color: '#57534E', marginBottom: '12px' }}>✨ {item.highlight}</p>}

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
                        {item.rating && <div style={{ background: '#FFFBEB', borderRadius: '10px', padding: '8px 14px' }}>{renderStars(item.rating)}</div>}
                        <div style={{ background: crowdBg(item.crowd), borderRadius: '10px', padding: '8px 14px', fontSize: '12px', fontWeight: 700, color: crowdColor(item.crowd) }}>{item.crowd}% crowd</div>
                        {type === 'hotel' && item.status && <div style={{ background: '#ECFDF5', borderRadius: '10px', padding: '8px 14px', fontSize: '12px', fontWeight: 600, color: '#16A34A' }}>{item.status}</div>}
                        {type === 'hotel' && item.stars && <div style={{ background: '#FEFCE8', borderRadius: '10px', padding: '8px 14px', fontSize: '12px' }}>{'⭐'.repeat(item.stars)}</div>}
                    </div>

                    <a href={`https://www.google.com/maps/search/${encodeURIComponent(item.name + ', Uttarakhand')}`} target="_blank" rel="noreferrer"
                        style={{ display: 'block', textAlign: 'center', padding: '12px', background: 'linear-gradient(135deg,#FACC15,#F59E0B)', color: '#1C1917', fontWeight: 700, fontSize: '14px', borderRadius: '12px', textDecoration: 'none' }}>
                        🗺️ Find on Maps
                    </a >
                </div >
            </div >
        </div >
    );
}

// ── Local Fallback Data ────────────────────────────────────────────────────
const LOCAL_CAFES = [
    { id: 1, name: "Café Deodar", emoji: "☕", type: "Café", location: "Mussoorie", distance: "0.3 km", specialty: "Himalayan Brew + Maggi", crowd: 22, priceRange: "₹150-400", rating: 4.3 },
    { id: 2, name: "Little Italy Lansdowne", emoji: "🍕", type: "Restaurant", location: "Lansdowne", distance: "1.2 km", specialty: "Wood-fired Pizza + Local Thali", crowd: 18, priceRange: "₹200-600", rating: 4.5 },
    { id: 3, name: "Kausani Tea Lounge", emoji: "🍃", type: "Tea House", location: "Kausani", distance: "0.5 km", specialty: "Kumaoni Black Tea + Pakora", crowd: 15, priceRange: "₹80-250", rating: 4.6 },
    { id: 4, name: "The Raven Café", emoji: "🦅", type: "Café", location: "Binsar", distance: "2.1 km", specialty: "Forest View Breakfast + Filter Coffee", crowd: 10, priceRange: "₹200-500", rating: 4.8 },
    { id: 5, name: "Sattal Organic Kitchen", emoji: "🌿", type: "Restaurant", location: "Sattal", distance: "0.8 km", specialty: "Organic Kumaoni Thali + Fresh Juices", crowd: 25, priceRange: "₹150-350", rating: 4.7 },
    { id: 6, name: "Chopta Camp Kitchen", emoji: "🏕️", type: "Camp Kitchen", location: "Chopta", distance: "0.2 km", specialty: "Campfire Meals + Hot Chai", crowd: 12, priceRange: "₹100-300", rating: 4.4 },
];
const LOCAL_HOTELS = [
    { id: 1, name: "Binsar Eco Lodge", emoji: "🌲", stars: 4, location: "Binsar", pricePerNight: 3200, status: "Peaceful", type: "Eco Lodge", highlight: "360° Himalayan views, no crowds", crowd: 15, rating: 4.8 },
    { id: 2, name: "Kausani Himalayan Retreat", emoji: "🏔️", stars: 3, location: "Kausani", pricePerNight: 2100, status: "Quiet", type: "Homestay", highlight: "Run by local family, organic meals included", crowd: 20, rating: 4.6 },
    { id: 3, name: "Lansdowne Heritage Bungalow", emoji: "🏡", stars: 3, location: "Lansdowne", pricePerNight: 2800, status: "Exclusive", type: "Heritage", highlight: "1920s British bungalow, forest walks", crowd: 12, rating: 4.7 },
    { id: 4, name: "Sattal Jungle Camp", emoji: "💧", stars: 3, location: "Sattal", pricePerNight: 1800, status: "Peaceful", type: "Campsite", highlight: "Lakeside tents, birding tours included", crowd: 18, rating: 4.5 },
    { id: 5, name: "Chopta Snow Camps", emoji: "❄️", stars: 3, location: "Chopta", pricePerNight: 2500, status: "Exclusive", type: "Camp", highlight: "Alpine meadows, stargazing nights", crowd: 10, rating: 4.9 },
    { id: 6, name: "Abbot Mount Cottage", emoji: "⛪", stars: 4, location: "Abbot Mount", pricePerNight: 4500, status: "Exclusive", type: "Heritage Cottage", highlight: "Only 5 rooms, colonial-era charm", crowd: 5, rating: 4.9 },
];
const LOCAL_SPECIALTIES = [
    { name: "Kafal", emoji: "🍒", desc: "Wild berries found in Kumaon forests — sweet, tangy, and seasonal" },
    { name: "Bal Mithai", emoji: "🍫", desc: "Traditional Kumaoni sweet coated in white sugar balls" },
    { name: "Kumaoni Thali", emoji: "🍱", desc: "Complete meal with bhatt ki churkani, chainsoo, and rice" },
    { name: "Jhangora Kheer", emoji: "🥛", desc: "Barnyard millet pudding — light, nutritious, and unique to the hills" },
    { name: "Aloo Ke Gutke", emoji: "🥔", desc: "Spiced potatoes tempered with Himalayan herbs and mustard" },
    { name: "Singodi", emoji: "🌿", desc: "Coconut and khoya dessert wrapped in maalu leaf — uniquely Garhwali" },
];
const AVOID_LIST = [
    { name: "Nainital Mall Road", emoji: "🚗", reason: "94% crowd · Jammed roads · 2hr wait times" },
    { name: "Kempty Falls", emoji: "💦", reason: "89% crowd · Parking overflow · Extremely noisy" },
    { name: "Haridwar Har Ki Pauri", emoji: "🙏", reason: "82% crowd on weekends · Best visited at dawn" },
    { name: "Mussoorie Mall Road", emoji: "🚶", reason: "78% crowd · Traffic jams from Library Chowk" },
];

function SkeletonRow() {
    return (
        <div style={{ padding: '16px', background: '#FEFCE8', border: '1px solid #FEF08A', borderRadius: '14px', marginBottom: '10px' }}>
            <div style={{ height: '120px', borderRadius: '10px', background: '#F5F5F4', marginBottom: '10px' }} className="skeleton" />
            <div className="skeleton" style={{ height: '14px', width: '50%', marginBottom: '8px' }} />
            <div className="skeleton" style={{ height: '11px', width: '75%' }} />
        </div>
    );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function EatsTab({ centerCoords }) {
    const [data, setData] = useState({ cafes: [], hotels: [], specialties: [], avoidList: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedCafe, setSelectedCafe] = useState(null);
    const [selectedHotel, setSelectedHotel] = useState(null);
    const [selectedSpot, setSelectedSpot] = useState(null);

    // Filters
    const [maxRadius, setMaxRadius] = useState(300);
    const [maxCrowd, setMaxCrowd] = useState(100);
    const [foodSearch, setFoodSearch] = useState('');
    const [selectedItemType, setSelectedItemType] = useState(null);
    const [activeSection, setActiveSection] = useState('cafes'); // 'cafes' | 'hotels' | 'nearby'

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            try {
                const [cR, hR, sR, aR] = await Promise.all([
                    fetch('/api/cafes'), fetch('/api/hotels'),
                    fetch('/api/specialties'), fetch('/api/avoid'),
                ]);
                const [cD, hD, sD, aD] = await Promise.all([cR.json(), hR.json(), sR.json(), aR.json()]);
                setData({
                    cafes: Array.isArray(cD) && cD.length > 0 ? cD : LOCAL_CAFES,
                    hotels: Array.isArray(hD) && hD.length > 0 ? hD : LOCAL_HOTELS,
                    specialties: Array.isArray(sD) && sD.length > 0 ? sD : LOCAL_SPECIALTIES,
                    avoidList: Array.isArray(aD) && aD.length > 0 ? aD : AVOID_LIST,
                });
                setError(null);
            } catch {
                setError('Showing cached data.');
                setData({
                    cafes: LOCAL_CAFES,
                    hotels: LOCAL_HOTELS,
                    specialties: LOCAL_SPECIALTIES,
                    avoidList: AVOID_LIST,
                });
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    // Nearby tourist spots for Nearby section
    const nearbyPlaces = PLACES.filter(p => !p.avoid).slice(0, 8);

    const TABS = [
        { key: 'cafes', label: '☕ Cafés' },
        { key: 'hotels', label: '🏨 Hotels' },
        { key: 'nearby', label: '📍 Nearby Spots' },
        { key: 'food', label: '🍽️ Local Food' },
    ];

    return (
        <div style={{ padding: '32px 40px' }}>
            <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '34px', fontWeight: 700, color: '#1C1917', marginBottom: '4px' }}>
                🍴 Eats &amp; Stay
            </h1>
            <p style={{ fontSize: '14px', color: '#78716C', marginBottom: '24px', lineHeight: 1.7 }}>
                Curated cafés, restaurants, hotels, and local specialties — picked for low crowds and authentic flavour.
                <br /><span style={{ fontSize: '12px', color: '#A8A29E' }}>💡 Click any card to see photos & details</span>
            </p>

            {error && (
                <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '10px', padding: '10px 14px', marginBottom: '16px', fontSize: '12px', color: '#C2410C', display: 'flex', gap: '8px' }}>
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Advanced Filters */}
            <div style={{
                background: '#FEFCE8', border: '1px solid #FEF08A', borderRadius: '16px',
                padding: '20px 24px', marginBottom: '32px', display: 'flex', gap: '20px', flexWrap: 'wrap',
                alignItems: 'center', boxShadow: '0 2px 10px rgba(234,179,8,0.06)'
            }}>
                <div style={{ flex: '1 1 200px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '6px' }}>🍔 Food / Vibe Search</div>
                    <input type="text" placeholder="e.g. Pizza, Maggi, View..." value={foodSearch} onChange={e => setFoodSearch(e.target.value)} style={{
                        width: '100%', padding: '10px 14px', borderRadius: '10px',
                        border: '1.5px solid #FDE047', background: 'white',
                        fontFamily: "'Outfit', sans-serif", fontSize: '14px', color: '#1C1917', outline: 'none'
                    }} />
                </div>

                <div style={{ flex: '1 1 200px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '6px' }}>👥 Max Crowd: {maxCrowd}%</div>
                    <input type="range" min={10} max={100} step={5} value={maxCrowd} onChange={e => setMaxCrowd(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#FACC15', cursor: 'pointer', marginTop: '6px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#A8A29E', marginTop: '2px' }}>
                        <span>Quiet</span><span>Packed</span>
                    </div>
                </div>

                <div style={{ flex: '1 1 200px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '6px' }}>🚗 Max Distance: {maxRadius} km</div>
                    <input type="range" min={10} max={300} step={10} value={maxRadius} onChange={e => setMaxRadius(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#FACC15', cursor: 'pointer', marginTop: '6px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#A8A29E', marginTop: '2px' }}>
                        <span>Nearby</span><span>Statewide</span>
                    </div>
                </div>
            </div>

            {/* Section Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
                {TABS.map(t => (
                    <button key={t.key} onClick={() => setActiveSection(t.key)} style={{
                        padding: '9px 18px', borderRadius: '99px',
                        border: `1.5px solid ${activeSection === t.key ? '#FACC15' : '#E5E5E5'}`,
                        background: activeSection === t.key ? '#FACC15' : 'white',
                        color: activeSection === t.key ? '#1C1917' : '#78716C',
                        fontWeight: activeSection === t.key ? 700 : 500,
                        fontSize: '13px', cursor: 'pointer', fontFamily: "'Outfit',sans-serif",
                        boxShadow: activeSection === t.key ? '0 2px 8px rgba(234,179,8,0.25)' : 'none',
                        transition: 'all 0.15s ease',
                    }}>{t.label}</button>
                ))}
            </div>

            {/* ── CAFES ── */}
            {activeSection === 'cafes' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '18px' }}>
                    {loading
                        ? Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
                        : (() => {
                            const items = data.cafes.map(c => ({
                                ...c,
                                calcDist: (c.lat && c.lng && centerCoords) ? haversine(centerCoords[0], centerCoords[1], c.lat, c.lng) : parseFloat(c.distance)
                            })).filter(c => {
                                if (c.crowd > maxCrowd) return false;
                                if (c.calcDist > maxRadius) return false;
                                const term = foodSearch.toLowerCase();
                                if (term && !c.specialty.toLowerCase().includes(term) && !c.name.toLowerCase().includes(term) && !c.type.toLowerCase().includes(term)) return false;
                                return true;
                            }).sort((a, b) => a.calcDist - b.calcDist);

                            if (items.length === 0) return <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', color: '#78716C' }}>No cafes match your filters. Try widening your search!</div>;

                            return items.map((cafe, i) => (
                                <div key={cafe.id} className="fade-up"
                                    onClick={() => { setSelectedCafe(cafe); setSelectedItemType('cafe'); }}
                                    style={{ borderRadius: '16px', overflow: 'hidden', background: '#FEFCE8', border: '1px solid #FEF08A', boxShadow: '0 2px 12px rgba(234,179,8,0.08)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', animationDelay: `${i * 60}ms` }}
                                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(234,179,8,0.2)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(234,179,8,0.08)'; }}
                                >
                                    {/* Photo */}
                                    <div style={{ height: '150px', overflow: 'hidden', position: 'relative', background: '#FFF7CC' }}>
                                        <img src={photoUrl('cafe', cafe.id)} alt={cafe.name}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={e => { e.target.style.display = 'none'; }} />
                                        <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: crowdBg(cafe.crowd), color: crowdColor(cafe.crowd), fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '99px' }}>{cafe.crowd}% crowd</div>
                                    </div>
                                    {/* Info */}
                                    <div style={{ padding: '14px 16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '14px', color: '#1C1917' }}>{cafe.emoji} {cafe.name}</div>
                                            <div style={{ fontWeight: 700, fontSize: '13px', color: '#D97706' }}>{cafe.priceRange}</div>
                                        </div>
                                        {cafe.rating && <div style={{ marginBottom: '4px' }}>{renderStars(cafe.rating)}</div>}
                                        <div style={{ fontSize: '12px', color: '#A8A29E', marginBottom: '4px' }}>{cafe.type} · {cafe.location}</div>
                                        <div style={{ fontSize: '12px', color: '#78716C' }}>🍽️ {cafe.specialty}</div>
                                    </div>
                                </div>
                            ));
                        })()
                    }
                </div>
            )}

            {/* ── HOTELS ── */}
            {activeSection === 'hotels' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '18px' }}>
                    {loading
                        ? Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
                        : (() => {
                            const items = data.hotels.map(h => ({
                                ...h,
                                calcDist: (h.lat && h.lng && centerCoords) ? haversine(centerCoords[0], centerCoords[1], h.lat, h.lng) : 50 // fallback distance
                            })).filter(h => {
                                if (h.crowd > maxCrowd) return false;
                                if (h.calcDist > maxRadius) return false;
                                const term = foodSearch.toLowerCase();
                                if (term && !h.highlight.toLowerCase().includes(term) && !h.name.toLowerCase().includes(term) && !h.type.toLowerCase().includes(term)) return false;
                                return true;
                            }).sort((a, b) => a.calcDist - b.calcDist);

                            if (items.length === 0) return <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', color: '#78716C' }}>No hotels match your filters. Try widening your search!</div>;

                            return items.map((hotel, i) => (
                                <div key={hotel.id} className="fade-up"
                                    onClick={() => { setSelectedHotel(hotel); setSelectedItemType('hotel'); }}
                                    style={{ borderRadius: '16px', overflow: 'hidden', background: '#FEFCE8', border: '1px solid #FEF08A', boxShadow: '0 2px 12px rgba(234,179,8,0.08)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', animationDelay: `${i * 60}ms` }}
                                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(234,179,8,0.2)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(234,179,8,0.08)'; }}
                                >
                                    {/* Photo */}
                                    <div style={{ height: '160px', overflow: 'hidden', position: 'relative', background: '#E0F2FE' }}>
                                        <img src={photoUrl('hotel', hotel.id)} alt={hotel.name}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={e => { e.target.style.display = 'none'; }} />
                                        <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(255,255,255,0.92)', color: '#1C1917', fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '99px' }}>{'⭐'.repeat(hotel.stars)}</div>
                                        <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'white', color: '#1C1917', fontSize: '13px', fontWeight: 800, padding: '4px 10px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>₹{hotel.pricePerNight?.toLocaleString('en-IN')}<span style={{ fontSize: '10px', fontWeight: 400, color: '#A8A29E' }}>/night</span></div>
                                    </div>
                                    {/* Info */}
                                    <div style={{ padding: '14px 16px' }}>
                                        <div style={{ fontWeight: 700, fontSize: '15px', color: '#1C1917', marginBottom: '4px' }}>{hotel.emoji} {hotel.name}</div>
                                        {hotel.rating && <div style={{ marginBottom: '4px' }}>{renderStars(hotel.rating)}</div>}
                                        <div style={{ fontSize: '12px', color: '#A8A29E', marginBottom: '6px' }}>{hotel.type} · {hotel.location}</div>
                                        <div style={{ fontSize: '12px', color: '#78716C', marginBottom: '8px' }}>✨ {hotel.highlight}</div>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            <span style={{ fontSize: '11px', background: '#ECFDF5', color: '#16A34A', padding: '2px 8px', borderRadius: '99px', border: '1px solid #BBF7D0', fontWeight: 600 }}>{hotel.status}</span>
                                            <span style={{ fontSize: '11px', background: crowdBg(hotel.crowd), color: crowdColor(hotel.crowd), padding: '2px 8px', borderRadius: '99px', fontWeight: 600 }}>{hotel.crowd}% crowd</span>
                                        </div>
                                    </div>
                                </div>
                            ));
                        })()
                    }
                </div>
            )}

            {/* ── NEARBY ── */}
            {activeSection === 'nearby' && (
                <div>
                    <div style={{ background: 'linear-gradient(135deg,#FEFCE8,#FFF7ED)', border: '1px solid #FEF08A', borderRadius: '14px', padding: '16px 20px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <span style={{ fontSize: '24px' }}>📍</span>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '14px', color: '#1C1917', marginBottom: '2px' }}>Nearby Tourist Spots</div>
                            <div style={{ fontSize: '13px', color: '#78716C' }}>Low-crowd places near top eats & stay destinations — click to see full details & photos</div>
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                        {(() => {
                            const items = PLACES.filter(p => p.tag === 'Hidden Gem').map(p => ({
                                ...p,
                                distance: (p.lat && p.lng && centerCoords) ? haversine(centerCoords[0], centerCoords[1], p.lat, p.lng) : 50 // fallback distance
                            })).filter(p => {
                                if (p.crowd > maxCrowd) return false;
                                if (p.distance > maxRadius) return false;
                                const term = foodSearch.toLowerCase();
                                if (term && !p.vibe.toLowerCase().includes(term) && !p.name.toLowerCase().includes(term) && !p.tag.toLowerCase().includes(term)) return false;
                                return true;
                            }).sort((a, b) => a.distance - b.distance);

                            if (items.length === 0) return <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', color: '#78716C' }}>No nearby spots match your filters. Try widening your search!</div>;

                            return items.map((place, i) => (
                                <div key={place.id} className="fade-up"
                                    onClick={() => setSelectedSpot(place)}
                                    style={{ borderRadius: '16px', overflow: 'hidden', background: '#FEFCE8', border: '1px solid #FEF08A', boxShadow: '0 2px 12px rgba(234,179,8,0.08)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', animationDelay: `${i * 50}ms` }}
                                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(234,179,8,0.2)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(234,179,8,0.08)'; }}
                                >
                                    <div style={{ height: '130px', background: '#FFF7CC', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '52px' }}>
                                        <img src={photoUrl('mountain', place.id)} alt={place.name}
                                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={e => { e.target.style.display = 'none'; }} />
                                        <span style={{ position: 'relative', zIndex: 1 }}>{place.emoji}</span>
                                        <div style={{ position: 'absolute', top: '8px', right: '8px', background: crowdBg(place.crowd), color: crowdColor(place.crowd), fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '99px' }}>{place.crowd}%</div>
                                    </div>
                                    <div style={{ padding: '12px 14px' }}>
                                        <div style={{ fontWeight: 700, fontSize: '13px', color: '#1C1917', marginBottom: '2px' }}>{place.name}</div>
                                        <div style={{ fontSize: '11px', color: '#78716C', marginBottom: '6px' }}>{place.vibe}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                                            <span style={{ color: '#D97706' }}>★ {place.rating}</span>
                                            <span style={{ color: '#A8A29E' }}>{place.tag}</span>
                                        </div>
                                    </div>
                                </div>
                            ));
                        })()
                        }
                    </div>
                </div>
            )}

            {/* ── LOCAL FOOD ── */}
            {activeSection === 'food' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }} className="eats-bottom-grid">
                    {/* Specialties */}
                    <div>
                        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '24px', fontWeight: 700, color: '#1C1917', marginBottom: '16px' }}>🍽️ Must-Try Local Food</h2>
                        <div style={{ background: 'linear-gradient(135deg, #FEFCE8, #FFFBF0)', border: '1px solid #FEF08A', borderRadius: '16px', overflow: 'hidden' }}>
                            {specialties.map((item, i) => (
                                <div key={item.name} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', padding: '14px 16px', borderBottom: i < specialties.length - 1 ? '1px solid #FEF08A' : 'none' }}>
                                    <span style={{ fontSize: '26px', flexShrink: 0 }}>{item.emoji}</span>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '14px', color: '#1C1917', marginBottom: '3px' }}>{item.name}</div>
                                        <div style={{ fontSize: '13px', color: '#78716C', lineHeight: 1.6 }}>{item.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Avoid */}
                    <div>
                        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '24px', fontWeight: 700, color: '#DC2626', marginBottom: '16px' }}>⚠️ Currently Overcrowded</h2>
                        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '16px', padding: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#DC2626', fontWeight: 600, marginBottom: '12px' }}>🚫 Avoid these spots today — way too crowded:</div>
                            {avoidList.map((place, i) => (
                                <div key={place.name} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '10px 0', borderBottom: i < avoidList.length - 1 ? '1px solid #FECACA' : 'none' }}>
                                    <span style={{ color: '#DC2626', fontSize: '10px', marginTop: '5px' }}>●</span>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '14px', color: '#1C1917' }}>{place.emoji} {place.name}</div>
                                        <div style={{ fontSize: '13px', color: '#78716C', marginTop: '2px', lineHeight: 1.5 }}>{place.reason}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Modals */}
            {selectedCafe && <EatsDetailModal item={selectedCafe} type="cafe" onClose={() => setSelectedCafe(null)} />}
            {selectedHotel && <EatsDetailModal item={selectedHotel} type="hotel" onClose={() => setSelectedHotel(null)} />}
            {selectedSpot && <PlaceDetailModal place={selectedSpot} onClose={() => setSelectedSpot(null)} />}
        </div>
    );
}
