import React from 'react';
import { LANGUAGES } from '../constants/languages';

export default function Header({ language, onLanguageChange, searchRef, globalSearch, setGlobalSearch }) {
    const handleLanguageSelect = (e) => {
        const selectedLabel = e.target.value;
        onLanguageChange(selectedLabel);

        const langCode = LANGUAGES.find(l => l.label === selectedLabel)?.code || 'en';

        const gtCombo = document.querySelector('.goog-te-combo');
        if (gtCombo) {
            gtCombo.value = langCode;
            gtCombo.dispatchEvent(new Event('change'));
        }
    };
    return (
        <header className="app-header">
            {/* Logo */}
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, flexShrink: 0 }}>
                <div style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: '26px',
                    fontWeight: 700,
                    color: '#1C1917',
                    letterSpacing: '-0.5px',
                }}>
                    <span style={{ color: '#EAB308' }}>देव</span>भूमि Guide
                </div>
                <div style={{
                    fontSize: '10px',
                    color: '#78716C',
                    fontWeight: 500,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                }}>Smart Tourism · Uttarakhand</div>
            </div>

            {/* Search Bar */}
            <div style={{ flex: 1, maxWidth: '440px', margin: '0 40px' }} className="header-search-wrap">
                <div style={{ position: 'relative' }}>
                    <span style={{
                        position: 'absolute', left: '14px', top: '50%',
                        transform: 'translateY(-50%)', fontSize: '16px', pointerEvents: 'none',
                    }}>🔍</span>
                    <input
                        ref={searchRef}
                        type="text"
                        value={globalSearch}
                        onChange={e => setGlobalSearch(e.target.value)}
                        placeholder='Search places, food, routes… (press "/" to focus)'
                        className="header-search"
                        style={{
                            width: '100%',
                            height: '42px',
                            padding: '0 40px 0 44px',
                            border: '1.5px solid #FEF08A',
                            borderRadius: '10px',
                            fontSize: '13.5px',
                            fontFamily: "'Outfit', sans-serif",
                            background: '#FFFBF0',
                            color: '#1C1917',
                            outline: 'none',
                            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                        }}
                        onFocus={e => {
                            e.target.style.borderColor = '#FACC15';
                            e.target.style.boxShadow = '0 0 0 3px rgba(250,204,21,0.2)';
                        }}
                        onBlur={e => {
                            e.target.style.borderColor = '#FEF08A';
                            e.target.style.boxShadow = 'none';
                        }}
                    />
                    <span style={{
                        position: 'absolute', right: '12px', top: '50%',
                        transform: 'translateY(-50%)',
                        fontSize: '11px', color: '#A8A29E',
                        background: '#F5F5F4', border: '1px solid #E5E5E5',
                        borderRadius: '4px', padding: '2px 5px',
                        fontFamily: "'Outfit', sans-serif",
                        pointerEvents: 'none',
                    }} className="search-shortcut-hint">/</span>
                </div>
            </div>

            {/* Right */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                        display: 'inline-block', width: '8px', height: '8px',
                        background: '#16A34A', borderRadius: '50%',
                        boxShadow: '0 0 0 3px rgba(22,163,74,0.2)',
                        animation: 'pulse 2s ease infinite',
                    }} />
                    <span style={{
                        background: 'linear-gradient(135deg, #FACC15, #F59E0B)',
                        color: '#1C1917', fontSize: '11px', fontWeight: 700,
                        padding: '2px 9px', borderRadius: '99px',
                        letterSpacing: '0.5px',
                    }}>LIVE</span>
                </div>

                <select
                    value={language}
                    onChange={handleLanguageSelect}
                    style={{
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '13px', fontWeight: 500,
                        color: '#1C1917', background: '#FEFCE8',
                        border: '1.5px solid #FEF08A', borderRadius: '8px',
                        padding: '6px 10px', cursor: 'pointer', outline: 'none',
                    }}
                >
                    {LANGUAGES.map(l => (
                        <option key={l.code} value={l.label}>{l.native}</option>
                    ))}
                </select>

                <div style={{
                    width: '38px', height: '38px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #FEFCE8, #FEF9C3)',
                    border: '1.5px solid #FEF08A',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '18px', cursor: 'pointer',
                    transition: 'all 0.15s ease',
                }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FEF9C3'}
                    onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(135deg, #FEFCE8, #FEF9C3)'}
                    title="Profile"
                >🏔️</div>
            </div>
        </header>
    );
}
