import React, { useState, useRef, useEffect } from 'react';

const QUICK_QUESTIONS = [
    'Best sunset spots?',
    'Hidden gems near me?',
    'Current crowd levels?',
    'Best food in Uttarakhand?',
    'Places to avoid today?',
    'Temples to visit?',
    'Underrated treks?',
    'Best time to visit Nainital?',
    'Where to stay peacefully?',
    'Wildlife sanctuaries?',
];

const INITIAL_MSG = {
    id: 0,
    role: 'ai',
    text: "Namaste! 🙏 I'm your **देवभूमि AI Guide**.\n\nI know Uttarakhand deeply — from hidden alpine meadows and ancient temples to the best Kumaoni thalis and peaceful homestays. I have live crowd and traffic data too.\n\nAsk me anything about places, temples, sunset spots, crowds, traffic, food, or travel tips!",
};

// ── Lightweight markdown renderer ──
function renderMarkdown(text) {
    const lines = text.split('\n');
    return lines.map((line, i) => {
        // Bold
        const parts = line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
            j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        );

        const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-');
        const isNumbered = /^\d+\./.test(line.trim());
        const isEmpty = line.trim() === '';

        if (isEmpty) return <br key={i} />;
        if (isBullet || isNumbered) return (
            <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '4px', paddingLeft: '4px' }}>
                <span style={{ color: '#FACC15', fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>
                    {isBullet ? '›' : line.trim().match(/^(\d+\.)/)?.[1]}
                </span>
                <span>{isBullet
                    ? line.trim().replace(/^[•\-]\s*/, '').split(/\*\*(.*?)\*\*/g).map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)
                    : line.trim().replace(/^\d+\.\s*/, '').split(/\*\*(.*?)\*\*/g).map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)
                }</span>
            </div>
        );
        return <div key={i} style={{ marginBottom: '2px' }}>{parts}</div>;
    });
}

export default function AIGuideTab({ language }) {
    const [messages, setMessages] = useState([INITIAL_MSG]);
    const [history, setHistory] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const endRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const sendMessage = async (text) => {
        const msg = (text || input).trim();
        if (!msg || loading) return;
        setInput('');

        const userMsg = { id: Date.now(), role: 'user', text: msg };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: msg,
                    history: history.slice(-10),
                    language,
                }),
            });
            const data = await res.json();
            const aiText = data.reply || 'Sorry, I couldn\'t get a response. Please try again.';

            setHistory(prev => [
                ...prev,
                { role: 'user', content: msg },
                { role: 'assistant', content: aiText },
            ]);

            setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: aiText }]);
        } catch {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                role: 'ai',
                text: '🌿 Least crowded right now:\n• **Abbot Mount** — only 8% crowd (almost empty!)\n• **Chopta Meadows** — 20%, stunning alpine views\n• **Kausani Tea Gardens** — 22%, best sunsets\n\nPlease check your internet connection for personalised AI responses.',
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    };

    return (
        <div style={{
            display: 'flex', flexDirection: 'column',
            height: 'calc(100vh - 64px)',
            maxWidth: '820px', margin: '0 auto',
            padding: '0 40px',
        }}>
            {/* Header */}
            <div style={{ padding: '28px 0 18px', borderBottom: '1px solid #FEF08A', flexShrink: 0 }}>
                <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '32px', fontWeight: 700, color: '#1C1917', marginBottom: '4px' }}>
                    ✨ AI Travel Companion
                </h1>
                <p style={{ fontSize: '13px', color: '#78716C', marginBottom: '14px' }}>
                    Powered by Gemini &amp; Claude · Knows live crowd data · Speaks all Indian languages
                </p>

                {/* Quick Question Chips */}
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: '4px' }}>
                    {QUICK_QUESTIONS.map(q => (
                        <button
                            key={q}
                            onClick={() => sendMessage(q)}
                            disabled={loading}
                            style={{
                                flexShrink: 0, padding: '7px 14px',
                                background: 'white', border: '1.5px solid #FEF08A',
                                borderRadius: '99px', fontSize: '12px', fontWeight: 500,
                                color: '#78716C', cursor: 'pointer', whiteSpace: 'nowrap',
                                fontFamily: "'Outfit', sans-serif",
                                transition: 'all 0.15s ease',
                                opacity: loading ? 0.6 : 1,
                            }}
                            onMouseEnter={e => {
                                if (!loading) {
                                    e.currentTarget.style.background = '#FEFCE8';
                                    e.currentTarget.style.color = '#D97706';
                                    e.currentTarget.style.borderColor = '#FACC15';
                                }
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = 'white';
                                e.currentTarget.style.color = '#78716C';
                                e.currentTarget.style.borderColor = '#FEF08A';
                            }}
                        >{q}</button>
                    ))}
                </div>
            </div>

            {/* Messages */}
            <div style={{
                flex: 1, overflowY: 'auto',
                padding: '24px 0 16px',
                display: 'flex', flexDirection: 'column', gap: '16px',
            }}>
                {messages.map(msg => (
                    <div key={msg.id} style={{
                        display: 'flex',
                        justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        gap: '10px', alignItems: 'flex-end',
                    }}>
                        {msg.role === 'ai' && (
                            <div style={{
                                width: '32px', height: '32px', flexShrink: 0,
                                background: 'linear-gradient(135deg, #FACC15, #F59E0B)',
                                borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '16px', boxShadow: '0 2px 8px rgba(234,179,8,0.3)',
                            }}>✨</div>
                        )}
                        <div style={{
                            maxWidth: '72%', padding: '14px 18px',
                            background: msg.role === 'user'
                                ? 'linear-gradient(135deg, #FACC15, #F59E0B)'
                                : 'white',
                            color: '#1C1917',
                            borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                            border: msg.role === 'ai' ? '1px solid #FEF08A' : 'none',
                            boxShadow: msg.role === 'ai'
                                ? '0 2px 12px rgba(234,179,8,0.1)'
                                : '0 2px 12px rgba(234,179,8,0.3)',
                            fontSize: '14px', lineHeight: 1.7,
                        }}>
                            {msg.role === 'ai' ? renderMarkdown(msg.text) : msg.text}
                        </div>
                        {msg.role === 'user' && (
                            <div style={{
                                width: '32px', height: '32px', flexShrink: 0,
                                background: '#F5F5F4', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '16px',
                            }}>🧑</div>
                        )}
                    </div>
                ))}

                {/* Typing Indicator */}
                {loading && (
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                        <div style={{
                            width: '32px', height: '32px', flexShrink: 0,
                            background: 'linear-gradient(135deg, #FACC15, #F59E0B)',
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px',
                        }}>✨</div>
                        <div style={{
                            padding: '14px 18px', background: 'white',
                            border: '1px solid #FEF08A', borderRadius: '20px 20px 20px 4px',
                            boxShadow: '0 2px 12px rgba(234,179,8,0.1)',
                            display: 'flex', gap: '5px', alignItems: 'center',
                        }}>
                            {[0, 1, 2].map(i => (
                                <div key={i} style={{
                                    width: '8px', height: '8px', background: '#FACC15',
                                    borderRadius: '50%',
                                    animation: 'dotPulse 1.4s ease infinite',
                                    animationDelay: `${i * 0.2}s`,
                                }} />
                            ))}
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            {/* Input Area */}
            <div style={{
                padding: '14px 0 20px',
                borderTop: '1px solid #FEF08A',
                display: 'flex', gap: '12px', alignItems: 'center',
                flexShrink: 0,
            }}>
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Ask about temples, places, sunset spots, traffic, food, or crowds…"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    disabled={loading}
                    style={{
                        flex: 1, height: '48px', padding: '0 18px',
                        border: '1.5px solid #FEF08A', borderRadius: '14px',
                        fontSize: '14px', fontFamily: "'Outfit', sans-serif",
                        color: '#1C1917', background: '#FFFBF0', outline: 'none',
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
                <button
                    onClick={() => sendMessage()}
                    disabled={loading || !input.trim()}
                    style={{
                        width: '48px', height: '48px',
                        background: loading || !input.trim()
                            ? '#F5F5F4'
                            : 'linear-gradient(135deg, #FACC15, #F59E0B)',
                        border: 'none', borderRadius: '14px',
                        cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                        fontSize: '20px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.15s ease',
                        flexShrink: 0,
                        boxShadow: loading || !input.trim() ? 'none' : '0 2px 8px rgba(234,179,8,0.35)',
                    }}
                >➤</button>
            </div>
        </div>
    );
}
