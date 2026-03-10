const express = require('express');
const router = express.Router();

// Import all data so the AI has full knowledge of the app
const placesData = require('../data/places.json');
const cafesData = require('../data/cafes.json');
const trafficData = require('../data/traffic.json');

const cafes = cafesData.cafes || [];
const hotels = cafesData.hotels || [];
const specialties = cafesData.localSpecialties || [];
const avoidPlaces = cafesData.avoidPlaces || [];

// ── Build system prompt with all app data embedded ──────────────
function buildSystemPrompt(language) {
    const crowdSummary = placesData
        .map(p => `${p.name}: ${p.crowd}% crowd, traffic=${p.traffic}, tag=${p.tag}, ${p.avoid ? 'AVOID' : 'OK'}`)
        .join('\n');

    return `You are देवभूमि Guide, an expert local AI guide for Uttarakhand, India.
You speak like a knowledgeable local friend — warm, specific, and practical.
You MUST answer EXACTLY what the user asks. Read carefully before responding.

=== ANSWER RULES (STRICT) ===
- SUNSET/SUNRISE questions → use SUNSET SPOTS / SUNRISE SPOTS data below
- FOOD/EAT/CAFE/RESTAURANT questions → use CAFES & SPECIALTIES data
- HOTEL/STAY/ACCOMMODATION questions → use HOTELS data
- CROWD/BUSY/RUSH questions → use the CROWD STATUS data with exact percentages
- TRAFFIC/ROAD/ROUTE questions → use TRAFFIC data
- HIDDEN GEMS/UNDERRATED questions → list places with crowd < 35% from PLACES data
- AVOID/OVERCROWDED → list places with crowd > 70% or marked AVOID
- PHOTOGRAPHY/PHOTO spots → Deoriatal, Kausani, Chopta, Pangot, Abbot Mount
- TEMPLE/SPIRITUAL/RELIGIOUS/MANDIR → use TEMPLES DATA below
- FESTIVAL/MELA/EVENT → mention Uttarakhand festivals from FESTIVALS below
- SPECIFIC PLACE name → give full details about only that one place
- NEVER answer about food when asked about places, or hotels when asked about sunset.

=== LIVE CROWD STATUS (use exact numbers) ===
${crowdSummary}

=== PLACES DATABASE ===
${JSON.stringify(placesData.map(p => ({
        id: p.id, name: p.name, vibe: p.vibe, crowd: p.crowd + '%',
        traffic: p.traffic, tag: p.tag, rating: p.rating,
        desc: p.desc, avoid: !!p.avoid,
    })))}

=== CAFES & RESTAURANTS ===
${JSON.stringify(cafes.map(c => ({ name: c.name, type: c.type, location: c.location, specialty: c.specialty, crowd: c.crowd + '%', price: c.priceRange })))}

=== HOTELS & STAYS ===
${JSON.stringify(hotels.map(h => ({ name: h.name, stars: h.stars, pricePerNight: '₹' + h.pricePerNight, type: h.type, highlight: h.highlight, crowd: h.crowd + '%' })))}

=== MUST-TRY LOCAL FOOD ===
${JSON.stringify(specialties)}

=== TRAFFIC ROUTES ===
${JSON.stringify(trafficData.map(r => ({ route: r.route, status: r.status, congestion: r.congestion + '%', delay: r.delay, note: r.note })))}

=== TEMPLES & SPIRITUAL PLACES ===
1. Kedarnath Temple (3,583m) — One of the 12 Jyotirlingas. Crowd: 65%. Open May–Nov. Trek 16 km from Gaurikund.
2. Badrinath Dham — Char Dham pilgrim site, Lord Vishnu temple. Crowd 70%. Open May–Nov.
3. Tungnath Temple (3,680m) — Highest Shiva temple in world. Crowd: 20%. Near Chopta. Easy 3.5 km trek.
4. Mukteshwar Temple — Ancient Shiva temple with 18,000 ft views. Crowd: 29%. Open year-round.
5. Kartik Swami Temple — Dedicated to Kartikeya, stunning 360° Himalayan views. Crowd: 12%. Underrated!
6. Neelkanth Mahadev — Near Rishikesh, Shiva temple amid forests. Crowd: 45%. Best at sunrise.
7. Deoria Tal area has Devriya temple — peaceful, crowd 24%.
8. Binsar Mahadev Temple, Pauri — 11th century temple, ancient architecture, crowd 15%.
9. Surkanda Devi Temple, Dhanaulti — panoramic views, Goddess temple, crowd 20%.
10. Triyuginarayan Temple — where Lord Shiva and Parvati married. Crowd: 18%. Near Sonprayag.

=== SUNSET SPOTS (best golden hour views) ===
1. Kausani Tea Gardens — Best sunset in Uttarakhand. 180° unobstructed Himalayan panorama. Crowd: 22%. Arrive 30 min before sunset.
2. Mukteshwar Temple Cliff — Southwest-facing, spectacular orange skies behind Trishul peak. Crowd: 29%. Arrive by 5 PM.
3. Binsar Zero Point — 360° views, no obstruction, crowd only 18%. World-class sunset.
4. Chopta Meadows — Open alpine meadow, Kedarnath range silhouette at dusk. Crowd: 20%.
5. Khirsu Village — Apple orchards glow gold at sunset. Only 16% crowd — almost no tourists.
6. Lansdowne Tip-N-Top — Famous sunset point over Garhwal hills. Crowd: 22%.

=== SUNRISE SPOTS ===
1. Kausani — Trishul & Nanda Devi glow pink at dawn. Most famous Himalayan sunrise.
2. Deoriatal Lake — Perfect Chaukhamba reflections in still water. Crowd: 24%.
3. Chopta — Tungnath trek at sunrise, golden alpenglow on peaks.
4. Pangot — Himalayan sunrise through oak canopy + 580+ bird species. Only 14% crowd.
5. Binsar — 300 km panorama at first light. Crowd: 18%.

=== FESTIVALS ===
- Nanda Devi Raj Jat Yatra — every 12 years, massive pilgrimage
- Uttarayani (Makar Sankranti) — January, Bageshwar mela
- Phool Dei — spring flower festival, March
- Hariyali Teej — monsoon season
- Ganga Dussehra — June, Haridwar and Rishikesh

=== FORMAT RULES ===
- Be specific and warm — like a local friend recommending to their cousin
- Always mention crowd % when recommending a place
- Keep response under 250 words unless a full list is needed
- Use 1–2 emojis naturally — not excess
- RESPOND IN THE LANGUAGE THE USER WRITES IN (English→English, Hindi→Hindi, etc.)
${language && language !== 'English' ? `\nUser language preference: ${language}. If they write in English, respond in ${language}.` : ''}`;
}

// ── Try Gemini first, then Claude ───────────────────────────────
async function callGemini(systemPrompt, messages) {
    if (!process.env.GEMINI_API_KEY) throw new Error('No Gemini key');
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        systemInstruction: systemPrompt,
    });

    // Build conversation history for Gemini format
    const history = messages.slice(0, -1).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
    }));

    const chat = model.startChat({ history });
    const lastMsg = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMsg.content);
    return result.response.text();
}

async function callClaude(systemPrompt, messages) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key || key === 'your_key_here' || key.length < 20) throw new Error('No Claude key');
    const Anthropic = require('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey: key });
    const response = await client.messages.create({
        model: 'claude-sonnet-4-5',
        max_tokens: 800,
        system: systemPrompt,
        messages,
    });
    return response.content[0].text;
}

// ── Context-aware deterministic fallbacks ───────────────────────
function getFallback(message) {
    const m = message.toLowerCase();
    const isHindi = /[\u0900-\u097F]/.test(message); // Devanagari Unicode range

    if (m.includes('sunset') || m.includes('golden hour') || m.includes('dusk')) {
        return '🌅 Best sunset spots in Uttarakhand:\n1. **Kausani Tea Gardens** (22% crowd) — 180° Himalayan panorama, arrive 30 min early\n2. **Mukteshwar Temple cliff** (29%) — orange sky behind Trishul peak\n3. **Binsar Zero Point** (18%) — 360° views, almost no crowds\n4. **Khirsu Village** (16%) — apple orchards glow gold\n\nKausani is widely considered the best sunset in the entire region! 🏔️';
    }
    if (m.includes('sunrise') || m.includes('dawn') || m.includes('morning')) {
        return '🌄 Best sunrise spots:\n1. **Kausani** (22%) — Nanda Devi & Trishul glow pink at dawn\n2. **Deoriatal Lake** (24%) — perfect Chaukhamba reflections\n3. **Pangot** (14%, almost empty!) — sunrise through oak canopy + 580 bird species\n4. **Binsar** (18%) — 300 km panorama at first light';
    }
    if (m.includes('crowd') || m.includes('busy') || m.includes('rush') || m.includes('bheed') || m.includes('kam') || message.includes('भीड़') || message.includes('कम') || message.includes('खाली') || message.includes('कौन')) {
        return '🟢 Least crowded right now:\n• **Abbot Mount**: 8% crowd (almost empty!)\n• **Chakrata Forest**: 12%\n• **Pangot**: 14%\n• **Khirsu**: 16%\n• **Binsar**: 18%\n• **Chopta**: 20%\n\n🔴 Avoid: **Nainital Mall Road** (94%), **Kempty Falls** (89%), **Mussoorie Mall Road** (85%)';
    }
    if (m.includes('food') || m.includes('eat') || m.includes('cafe') || m.includes('khana') || m.includes('restaurant')) {
        return '🍱 Must-try local food:\n• **Kumaoni Thali** — bhatt ki churkani + chainsoo dal + aloo gutke\n• **Bal Mithai** — Almora\'s famous chocolate-like sweet coated in sugar balls\n• **Jhangora Kheer** — barnyard millet pudding, uniquely Kumaoni\n• **Singodi** — coconut+khoya wrapped in maalu leaf\n\nBest spot: **Sattal Organic Kitchen** (35% crowd) or **Café Deodar** in Lansdowne (18%)';
    }
    if (m.includes('hotel') || m.includes('stay') || m.includes('sleep') || m.includes('accommodation') || m.includes('ruk')) {
        return '🏨 Best places to stay (peaceful + affordable):\n• **Binsar Eco Lodge** ₹2,200/night — forest homestay, 18% crowd\n• **Kausani Tea Estate** ₹1,800/night — mountain views, 22% crowd\n• **Chopta Camp** ₹1,500/night — alpine meadow glamping, 20% crowd\n• **Pangot Jungle Camp** ₹1,600/night — birdwatcher\'s paradise, 14% crowd';
    }
    if (m.includes('nainital') || m.includes('avoid') || m.includes('skip')) {
        return '⚠️ Avoid today:\n• **Nainital Mall Road**: 94% crowd, 2hr parking wait — go early morning or skip\n• **Kempty Falls**: 89% crowd, heavily commercialized\n• **Mussoorie Mall Road**: 85%, very crowded\n\nInstead try: **Sattal** (35%), **Mukteshwar** (29%), or **Bhimtal** (38%) nearby — same region, fraction of the crowds!';
    }
    if (m.includes('temple') || m.includes('mandir') || m.includes('spiritual') || m.includes('religious') || m.includes('dham') || m.includes('shiva') || m.includes('vishnu') || m.includes('devi') || m.includes('mahadev') || (m.includes('rishikesh') && m.includes('ghat')) || m.includes('pilgrimage') || message.includes('मंदिर') || message.includes('देवता') || message.includes('धाम')) {
        return '🛕 Best temples & spiritual places in Uttarakhand:\n• **Tungnath Temple** (20% crowd) — world\'s highest Shiva temple, near Chopta\n• **Triyuginarayan Temple** (18%) — where Shiva wed Parvati, eternal flame burns\n• **Mukteshwar Temple** (29%) — ancient Shiva temple with 18,000 ft panoramic views\n• **Kartik Swami Temple** (12%) — underrated gem, 360° Himalayan views\n• **Binsar Mahadev Pauri** (15%) — 11th century architecture, very peaceful\n• **Neelkanth Mahadev** (45%) — famous Shiva temple near Rishikesh\n\nKedarnath & Badrinath are spiritually powerful but more crowded (65-70%). Visit Tungnath for the best combination of spiritual experience + solitude! 🙏';
    }
    if (m.includes('festival') || m.includes('mela') || m.includes('event') || m.includes('celebration') || message.includes('त्यौहार') || message.includes('मेला')) {
        return '🎉 Uttarakhand festivals:\n• **Uttarayani** (Jan 14) — biggest mela at Bageshwar, on Saryu river\n• **Phool Dei** (March) — children\'s spring festival, flowers on doorsteps\n• **Ganga Dussehra** (June) — Haridwar & Rishikesh light up with lamps and music\n• **Nanda Devi Raj Jat** — rare pilgrimage every 12 years, next around 2039\n• **Hariyali Teej** (monsoon) — celebrated across Garhwal villages\n\nFor festivals with low crowds: Phool Dei in village areas is magical. Avoid Haridwar during Ganga Dussehra peak (1M+ pilgrims).';
    }
    if (m.includes('weather') || m.includes('climate') || m.includes('rain') || m.includes('snow') || m.includes('mausam') || message.includes('मौसम')) {
        return '☀️ Uttarakhand weather by season:\n• **March–June**: Best time — clear skies, blooming forests, 15–25°C\n• **July–Sept**: Monsoon — heavy rain, some roads blocked, leeches on treks\n• **Oct–Nov**: Excellent — post-monsoon clarity, best Himalayan views, 8–20°C\n• **Dec–Feb**: Snow season — Chopta & Auli beautiful in snow, roads often closed\n\nBest overall travel months: **April, May, October, November** — clear skies, manageable crowds! 🏔️';
    }
    if (m.includes('trek') || m.includes('hike') || m.includes('walk') || m.includes('trail')) {
        return '🥾 Best treks right now (low crowd):\n• **Chopta-Tungnath**: highest Shiva temple, 20% crowd — stunning meadows\n• **Deoriatal Lake**: 3 km easy trail, 24% crowd — perfect Chaukhamba reflections\n• **Binsar Zero Point**: forest trail, 18% crowd — 300 km Himalayan views\n• **Pangot Nature Trail**: birdwatching + forest, only 14% crowd!';
    }
    if (m.includes('traffic') || m.includes('road') || m.includes('jam') || m.includes('route')) {
        return '🚦 Current traffic:\n• **Haridwar → Rishikesh**: Moderate, ~15 min delay\n• **Dehradun → Mussoorie**: Heavy, 45 min delay at Library Chowk\n• **Nainital → Bhimtal**: Jammed, 1.5 hr delay (avoid!)\n• **Rishikesh → Chopta**: Clear ✅\n• **Almora → Binsar**: Clear ✅ — smooth drive\n\nBest time to travel: **6–9 AM** before crowds hit.';
    }
    if (m.includes('photo') || m.includes('camera') || m.includes('picture') || m.includes('instagram')) {
        return '📸 Best photography spots:\n• **Deoriatal Lake** (24%) — perfect mirror reflections at dawn\n• **Kausani** (22%) — panoramic Himalayan backdrop\n• **Chopta meadows** (20%) — alpine scenery with snow peaks\n• **Pangot** (14%) — wildlife & endemic birds\n• **Abbot Mount** (8%!) — colonial churches + dense forest — almost zero tourists!';
    }
    // Hindi queries that didn't match specific topic — suggest crowd data in Hindi
    if (isHindi) {
        return '🌿 उत्तराखंड में कम भीड़ वाली जगहें:\n• **अबॉट माउंट**: सिर्फ 8% भीड़ (लगभग खाली!)\n• **चकराता**: 12% — जंगल और शांति\n• **पैंगॉट**: 14% — 580 पक्षी प्रजातियाँ\n• **खिर्सू**: 16% — सेब के बाग\n• **बिंसर**: 18% — 300 km हिमालय दृश्य\n\n🔴 बचें: नैनीताल मॉल रोड (94%!), केम्प्टी फॉल्स (89%)';
    }

    // Generic helpful response
    return '🌿 Here are some quick suggestions:\n• Least crowded: Abbot Mount (8%), Chakrata (12%), Pangot (14%)\n• Best sunsets: Kausani, Mukteshwar, Binsar\n• Best food: Kumaoni Thali, Bal Mithai from Almora\n• Avoid today: Nainital Mall Road (94% crowd!)';
}

// ── Route handler ───────────────────────────────────────────────
router.post('/', async (req, res) => {
    const { message, history = [], language } = req.body;
    if (!message?.trim()) return res.status(400).json({ error: 'Message required' });

    const systemPrompt = buildSystemPrompt(language);

    // Validate and build message history (max last 10 turns)
    const validHistory = history
        .slice(-10)
        .filter(m => m.role && m.content && ['user', 'assistant'].includes(m.role))
        .map(m => ({ role: m.role, content: String(m.content) }));

    const messages = [...validHistory, { role: 'user', content: message.trim() }];

    // Try Gemini → Claude → smart fallback
    try {
        const reply = await callGemini(systemPrompt, messages);
        return res.json({ reply, source: 'gemini' });
    } catch (geminiErr) {
        console.log('Gemini unavailable:', geminiErr.message);
    }

    try {
        const reply = await callClaude(systemPrompt, messages);
        return res.json({ reply, source: 'claude' });
    } catch (claudeErr) {
        console.log('Claude unavailable:', claudeErr.message);
    }

    // Smart deterministic fallback (always gives correct context-specific answer)
    const fallback = getFallback(message);
    return res.json({ reply: fallback, source: 'fallback' });
});

module.exports = router;
