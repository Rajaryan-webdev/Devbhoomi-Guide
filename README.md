# 🏔️ देवभूमि Guide — Smart Tourism App for Uttarakhand

A beautiful, production-ready tourism discovery app that helps travellers find hidden gems, avoid crowded spots, and explore Uttarakhand smartly with real-time crowd data and an AI-powered travel companion.

![Theme](https://img.shields.io/badge/theme-White%20%26%20Gold-FACC15?style=for-the-badge)
![Stack](https://img.shields.io/badge/stack-React%20%2B%20Node.js-61DAFB?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-Claude%20Sonnet-8B5CF6?style=for-the-badge)

---

## ✨ Features

| Tab | Description |
|-----|-------------|
| 🗺️ **Map** | Interactive Leaflet map with live location, radius filter (10–300 km), and crowd markers |
| 🧭 **Discover** | Hidden gems ranked by crowd level, all destinations with crowd bars |
| 🚦 **Traffic** | Live route congestion data with colour-coded status and delay estimates |
| 🍴 **Eats** | Local cafés, recommended homestays, must-try foods, and places to avoid |
| ✨ **AI Guide** | Claude-powered chat guide that speaks all Indian languages |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment
Edit `.env` at the project root:
```env
ANTHROPIC_API_KEY=your_claude_api_key_here
PORT=3001
CLIENT_URL=http://localhost:5173
```

> **Get a Claude API key** at [console.anthropic.com](https://console.anthropic.com). The AI chat has rich fallback responses even without a key.

### 3. Start the app
```bash
npm run dev
```

This starts:
- **Server** → http://localhost:3001
- **Client** → http://localhost:5173

Open http://localhost:5173 in your browser (best viewed at mobile width ~390px).

---

## 📁 Project Structure

```
crowdless_app/
├── .env                    # Environment variables
├── package.json            # Root scripts with concurrently
├── client/                 # React + Vite frontend
│   ├── public/
│   │   ├── index.html      # Entry HTML with Leaflet CDN
│   │   └── manifest.json   # PWA manifest
│   └── src/
│       ├── main.jsx        # App entry point
│       ├── index.css       # Global styles
│       ├── App.jsx         # Root component with tab routing
│       ├── components/
│       │   ├── Header.jsx       # App header with language selector
│       │   ├── TabBar.jsx       # Bottom navigation
│       │   ├── MapTab.jsx       # Interactive map with markers
│       │   ├── DiscoverTab.jsx  # Hidden gems discovery
│       │   ├── TrafficTab.jsx   # Live traffic routes (API)
│       │   ├── EatsTab.jsx      # Cafés, hotels, food (API)
│       │   ├── AIGuideTab.jsx   # Claude AI chat
│       │   ├── PlaceCard.jsx    # Reusable place card
│       │   └── CrowdBar.jsx     # Crowd level visualizer
│       ├── constants/
│       │   ├── places.js        # 15 Uttarakhand places
│       │   ├── cafes.js         # Cafes, hotels, food data
│       │   └── languages.js     # Supported Indian languages
│       └── utils/
│           └── haversine.js     # Distance calculation
└── server/                 # Node.js + Express backend
    ├── index.js            # Express server
    ├── data/
    │   ├── places.json     # Places data
    │   ├── cafes.json      # Cafes, hotels, specialties, avoid
    │   └── traffic.json    # Traffic routes
    └── routes/
        ├── places.js       # GET /api/places
        ├── cafes.js        # GET /api/cafes, /hotels, /specialties, /avoid
        ├── traffic.js      # GET /api/traffic
        └── chat.js         # POST /api/chat (Claude AI)
```

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Server health check |
| `/api/places` | GET | All 15 Uttarakhand places |
| `/api/traffic` | GET | Route traffic data |
| `/api/cafes` | GET | Local cafés |
| `/api/hotels` | GET | Recommended stays |
| `/api/specialties` | GET | Must-try local foods |
| `/api/avoid` | GET | Currently overcrowded spots |
| `/api/chat` | POST | AI chat (body: `{ message, language }`) |

---

## 🎨 Design System

- **Colors**: White (#FFFFFF) + Gold (#FACC15 / #EAB308)
- **Typography**: Cormorant Garamond (headings) + Outfit (body)
- **Crowd Colors**: 🟢 <35% Low · 🟡 35-65% Moderate · 🔴 >65% High

---

## 🌐 Languages Supported

English, हिंदी, বাংলা, தமிழ், తెలుగు, ਪੰਜਾਬੀ, ગુજરાતી, ಕನ್ನಡ, മലയാളം, मराठी, ଓଡ଼ିଆ, অসমীয়া

---

## 📜 License

MIT
