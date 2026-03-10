import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MapTab from './components/MapTab';
import DiscoverTab from './components/DiscoverTab';
import TrafficTab from './components/TrafficTab';
import EatsTab from './components/EatsTab';
import TemplesTab from './components/TemplesTab';
import AIGuideTab from './components/AIGuideTab';
import { PLACES } from './constants/places';
import { haversine } from './utils/haversine';

const UTTARAKHAND_CENTER = [30.0668, 79.0193];

export default function App() {
    const [activeTab, setActiveTab] = useState('map');
    const [language, setLanguage] = useState('English');

    // Map state lifted to App for sidebar info card
    const [locationStatus, setLocationStatus] = useState('idle');
    const [userCoords, setUserCoords] = useState(null);
    const [coordsDisplay, setCoordsDisplay] = useState('');
    const [radius, setRadius] = useState(100);
    const [centerCoords, setCenterCoords] = useState(UTTARAKHAND_CENTER);
    const [globalSearch, setGlobalSearch] = useState('');

    const searchRef = useRef(null);

    // "/" keyboard shortcut to focus search bar
    useEffect(() => {
        const handleKey = (e) => {
            const tag = document.activeElement?.tagName;
            if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
                e.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    // Derived counts for sidebar info card
    const nearbyPlaces = PLACES.map(p => ({
        ...p,
        distance: haversine(centerCoords[0], centerCoords[1], p.lat, p.lng),
    })).filter(p => p.distance <= radius);

    const gemsCount = nearbyPlaces.filter(
        p => !p.avoid && (p.tag === 'Hidden Gem' || p.tag === 'Secret Spot')
    ).length;
    const avoidCount = nearbyPlaces.filter(p => p.avoid || p.tag === 'Avoid Now').length;

    const renderTab = () => {
        switch (activeTab) {
            case 'map': return (
                <MapTab
                    locationStatus={locationStatus}
                    onLocationStatusChange={setLocationStatus}
                    userCoords={userCoords}
                    onUserCoordsChange={setUserCoords}
                    coordsDisplay={coordsDisplay}
                    onCoordsDisplayChange={setCoordsDisplay}
                    radius={radius}
                    onRadiusChange={setRadius}
                    centerCoords={centerCoords}
                    onCenterCoordsChange={setCenterCoords}
                />
            );
            case 'discover': return <DiscoverTab centerCoords={centerCoords} globalSearch={globalSearch} globalRadius={radius} />;
            case 'sacred': return <TemplesTab />;
            case 'traffic': return <TrafficTab />;
            case 'eats': return <EatsTab centerCoords={centerCoords} globalSearch={globalSearch} globalRadius={radius} />;
            case 'ai': return <AIGuideTab language={language} />;
            default: return null;
        }
    };

    return (
        <div className="app-shell">
            <Header
                language={language}
                onLanguageChange={setLanguage}
                searchRef={searchRef}
                globalSearch={globalSearch}
                setGlobalSearch={setGlobalSearch}
            />
            <div className="app-body">
                <Sidebar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    locationStatus={locationStatus}
                    coordsDisplay={coordsDisplay}
                    radius={radius}
                    onRadiusChange={setRadius}
                    gemsCount={gemsCount}
                    avoidCount={avoidCount}
                />
                <main className="app-main">
                    {renderTab()}
                </main>
            </div>
        </div>
    );
}
