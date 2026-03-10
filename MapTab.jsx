import React, { useEffect, useRef, useState, useCallback } from 'react';
import { PLACES } from '../constants/places';
import { haversine } from '../utils/haversine';
import { crowdColor } from './CrowdBar';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const UTTARAKHAND_CENTER = [30.0668, 79.0193];

export default function MapTab({
    locationStatus = 'idle',
    onLocationStatusChange = () => { },
    userCoords = null,
    onUserCoordsChange = () => { },
    coordsDisplay = '',
    onCoordsDisplayChange = () => { },
    radius = 100,
    onRadiusChange = () => { },
    centerCoords = UTTARAKHAND_CENTER,
    onCenterCoordsChange = () => { },
}) {
    const mapContainerRef = useRef(null);
    const leafRef = useRef(null);
    const markersLayerRef = useRef(null);

    const [filter, setFilter] = useState('all');
    const [selectedPlace, setSelectedPlace] = useState(null);
    const [mapReady, setMapReady] = useState(false);

    // 1. Initialize Leaflet Map (Run strictly ONCE)
    useEffect(() => {
        if (leafRef.current) return; // Prevent double init

        const map = L.map(mapContainerRef.current, {
            center: UTTARAKHAND_CENTER,
            zoom: 8,
            zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap',
            crossOrigin: '',
        }).addTo(map);

        leafRef.current = map;
        markersLayerRef.current = L.layerGroup().addTo(map);

        // Automatically invalidate map size on container resize
        const ro = new ResizeObserver(() => {
            map.invalidateSize();
        });
        ro.observe(mapContainerRef.current);
        window.__map_ro = ro; // Attach for cleanup

        setMapReady(true);

        return () => {
            if (window.__map_ro) {
                window.__map_ro.disconnect();
                delete window.__map_ro;
            }
            if (leafRef.current) {
                leafRef.current.remove();
                leafRef.current = null;
            }
        };
    }, []);

    // 2. Clear and Render Markers (Runs when dependencies change)
    useEffect(() => {
        const map = leafRef.current;
        const layer = markersLayerRef.current;

        if (!map || !L || !layer || !mapReady) return;

        layer.clearLayers();

        // Draw active radius circle
        L.circle(centerCoords, {
            radius: radius * 1000,
            color: '#FACC15',
            fillColor: '#FACC15',
            fillOpacity: 0.06,
            weight: 2,
            dashArray: '8 5',
        }).addTo(layer);

        // Calculate and Draw Places inside radius
        const inRadius = PLACES
            .map(p => ({ ...p, distance: haversine(centerCoords[0], centerCoords[1], p.lat, p.lng) }))
            .filter(p => p.distance <= radius)
            .filter(p => {
                if (filter === 'gems') return p.tag === 'Hidden Gem' || p.tag === 'Secret Spot';
                if (filter === 'avoid') return p.avoid || p.tag === 'Avoid Now';
                return true;
            });

        inRadius.forEach(place => {
            const color = crowdColor(place.crowd);
            const icon = L.divIcon({
                html: `<div style="
                  background:white;border:2px solid ${color};border-radius:99px;
                  padding:3px 8px;font-family:Outfit,sans-serif;font-size:11px;
                  font-weight:700;color:#1C1917;white-space:nowrap;
                  box-shadow:0 3px 10px rgba(0,0,0,0.15);
                  display:flex;align-items:center;gap:3px;cursor:pointer;
                ">${place.emoji} ${place.crowd}%</div>`,
                className: '',
                iconAnchor: [0, 0],
            });

            const marker = L.marker([place.lat, place.lng], { icon });
            marker.bindPopup(`
              <div style="padding:14px;min-width:220px;font-family:Outfit,sans-serif;">
                <div style="font-size:22px;margin-bottom:6px;">${place.emoji}</div>
                <div style="font-weight:700;font-size:14px;color:#1C1917;margin-bottom:2px;">${place.name}</div>
                <div style="font-size:11px;color:#78716C;margin-bottom:8px;">${place.vibe}</div>
                <div style="font-size:11px;color:#A8A29E;margin-bottom:4px;">📍 ${place.distance.toFixed(1)} km away</div>
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:10px;">
                  <span style="color:#D97706;font-weight:600;">★ ${place.rating}</span>
                  <span style="color:${color};font-weight:600;">${place.crowd}% crowd</span>
                </div>
              </div>`, { maxWidth: 260 });

            marker.on('click', () => setSelectedPlace(place));
            marker.addTo(layer);
        });

        // Draw User Marker if location is found
        if (locationStatus === 'found' && userCoords) {
            const userIcon = L.divIcon({
                html: `<div style="width:16px;height:16px;background:#16A34A;border:3px solid white;border-radius:50%;box-shadow:0 0 0 8px rgba(22,163,74,0.2);"></div>`,
                className: '',
                iconAnchor: [8, 8],
            });
            L.marker(userCoords, { icon: userIcon }).addTo(layer);
        }

    }, [mapReady, centerCoords, radius, filter, locationStatus, userCoords]);

    const handleEnableLocation = () => {
        if (!navigator.geolocation) { onLocationStatusChange('error'); return; }
        onLocationStatusChange('loading');
        navigator.geolocation.getCurrentPosition(
            pos => {
                const { latitude, longitude } = pos.coords;
                onUserCoordsChange([latitude, longitude]);
                onCenterCoordsChange([latitude, longitude]);
                onCoordsDisplayChange(`${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`);
                onLocationStatusChange('found');

                if (leafRef.current) {
                    leafRef.current.flyTo([latitude, longitude], 9, { duration: 1.2 });
                }
            },
            () => {
                onLocationStatusChange('error');
                onCoordsDisplayChange('Location unavailable — using Uttarakhand center');
            }
        );
    };

    const nearbyPlaces = PLACES
        .map(p => ({ ...p, distance: haversine(centerCoords[0], centerCoords[1], p.lat, p.lng) }))
        .filter(p => p.distance <= radius)
        .filter(p => {
            if (filter === 'gems') return p.tag === 'Hidden Gem' || p.tag === 'Secret Spot';
            if (filter === 'avoid') return p.avoid || p.tag === 'Avoid Now';
            return true;
        })
        .sort((a, b) => a.distance - b.distance);

    return (
        <div style={{ padding: '24px 32px' }} className="map-tab-root">
            <div className="map-layout" style={{
                display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', alignItems: 'start',
            }}>
                {/* ── Controls ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: 'calc(100vh - 160px)', overflowY: 'auto' }}>
                    <button
                        onClick={handleEnableLocation}
                        disabled={locationStatus === 'loading'}
                        style={{
                            width: '100%', padding: '11px 16px',
                            background: locationStatus === 'found' ? 'linear-gradient(135deg,#16A34A,#15803D)' : 'linear-gradient(135deg,#FACC15,#F59E0B)',
                            color: locationStatus === 'found' ? 'white' : '#1C1917',
                            border: 'none', borderRadius: '12px',
                            fontFamily: "'Outfit',sans-serif", fontSize: '14px',
                            fontWeight: 700, cursor: locationStatus === 'loading' ? 'not-allowed' : 'pointer',
                            boxShadow: '0 2px 8px rgba(234,179,8,0.25)', flexShrink: 0,
                        }}
                    >
                        {locationStatus === 'loading' ? '⏳ Getting location…' :
                            locationStatus === 'found' ? '✅ Location Active' : '📍 Enable My Location'}
                    </button>

                    {coordsDisplay && (
                        <div style={{
                            fontSize: '11px', color: locationStatus === 'error' ? '#DC2626' : '#78716C',
                            textAlign: 'center', background: locationStatus === 'error' ? '#FEF2F2' : '#FEFCE8',
                            padding: '5px 10px', borderRadius: '8px', border: '1px solid #FEF08A',
                        }}>{coordsDisplay}</div>
                    )}

                    <div style={{ background: '#FFFBF0', borderRadius: '12px', padding: '14px', border: '1px solid #FEF08A' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}>Search Radius</span>
                            <span style={{ fontSize: '22px', fontWeight: 800, color: '#EAB308' }}>
                                {radius}<span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}> km</span>
                            </span>
                        </div>
                        <input type="range" min={10} max={300} step={5} value={radius}
                            onChange={(e) => onRadiusChange(Number(e.target.value))}
                            style={{ width: '100%', accentColor: '#FACC15', cursor: 'pointer' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#A8A29E', marginTop: '4px' }}>
                            <span>10 km</span><span>150 km</span><span>300 km</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {[
                            { key: 'all', label: '🗺️ All Places' },
                            { key: 'gems', label: '🔮 Hidden Gems' },
                            { key: 'avoid', label: '⚠️ Avoid Now' },
                        ].map(chip => (
                            <button key={chip.key} onClick={() => setFilter(chip.key)} style={{
                                padding: '6px 12px', borderRadius: '99px',
                                border: `1.5px solid ${filter === chip.key ? '#FACC15' : '#E5E5E5'}`,
                                background: filter === chip.key ? '#FACC15' : 'white',
                                color: filter === chip.key ? '#1C1917' : '#78716C',
                                fontWeight: filter === chip.key ? 700 : 500,
                                fontSize: '12px', cursor: 'pointer', fontFamily: "'Outfit',sans-serif",
                            }}>{chip.label}</button>
                        ))}
                    </div>

                    {selectedPlace && (
                        <div style={{ padding: '14px', background: '#FEFCE8', borderRadius: '14px', border: '1px solid #FEF08A', borderLeft: '4px solid #FACC15', position: 'relative' }}>
                            <button onClick={() => setSelectedPlace(null)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#A8A29E' }}>×</button>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '6px' }}>
                                <span style={{ fontSize: '28px' }}>{selectedPlace.emoji}</span>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: '#1C1917' }}>{selectedPlace.name}</div>
                                    <div style={{ fontSize: '12px', color: '#78716C' }}>{selectedPlace.vibe}</div>
                                </div>
                            </div>
                            <p style={{ fontSize: '12px', color: '#78716C', marginBottom: '10px', lineHeight: 1.5 }}>{selectedPlace.desc}</p>
                            <a href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPlace.lat},${selectedPlace.lng}`} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: '8px', background: 'linear-gradient(135deg,#FACC15,#F59E0B)', color: '#1C1917', fontWeight: 700, fontSize: '13px', borderRadius: '10px', textDecoration: 'none' }}>🗺️ Get Directions</a>
                        </div>
                    )}

                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#1C1917', marginBottom: '4px' }}>
                        {nearbyPlaces.length} places within {radius} km
                    </div>
                    {nearbyPlaces.map(place => (
                        <div key={place.id} onClick={() => {
                            setSelectedPlace(place);
                            if (leafRef.current) leafRef.current.flyTo([place.lat, place.lng], 12);
                        }} style={{
                            display: 'flex', alignItems: 'center', gap: '10px',
                            padding: '10px 12px', background: '#FEFCE8',
                            border: '1px solid #FEF08A', borderRadius: '12px', cursor: 'pointer',
                        }}>
                            <span style={{ fontSize: '16px', flexShrink: 0 }}>{place.emoji}</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 600, fontSize: '12px', color: '#1C1917', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{place.name}</div>
                                <div style={{ fontSize: '11px', color: '#78716C' }}>{place.vibe}</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', flexShrink: 0 }}>
                                <span style={{ fontSize: '10px', color: '#A8A29E', background: '#F5F5F4', padding: '2px 5px', borderRadius: '99px' }}>{place.distance.toFixed(1)} km</span>
                                <span style={{ fontSize: '11px', fontWeight: 700, color: crowdColor(place.crowd) }}>{place.crowd}%</span>
                            </div>
                        </div>
                    ))}
                    {nearbyPlaces.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '24px 0', color: '#A8A29E', fontSize: '13px' }}>
                            No places in this radius.<br />Try increasing the slider!
                        </div>
                    )}
                </div>

                {/* ── Map Container ── */}
                <div style={{ height: 'calc(100vh - 160px)', minHeight: '480px', borderRadius: '16px', overflow: 'hidden', border: '2px solid #FEF08A', boxShadow: '0 4px 24px rgba(234,179,8,0.15)', position: 'relative', background: '#FFFBF0' }}>
                    {!mapReady && (
                        <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#FFFBF0' }}>
                            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🗺️</div>
                            <div style={{ fontSize: '14px', color: '#78716C', fontWeight: 500 }}>Loading map…</div>
                        </div>
                    )}
                    <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
                </div>
            </div>
        </div>
    );
}
