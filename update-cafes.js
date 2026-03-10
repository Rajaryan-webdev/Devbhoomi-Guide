const fs = require('fs');
const path = './server/data/cafes.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

const coords = {
    'Mussoorie': { lat: 30.4598, lng: 78.0644 },
    'Lansdowne': { lat: 29.8377, lng: 78.6871 },
    'Kausani': { lat: 29.8447, lng: 79.5933 },
    'Binsar': { lat: 29.7041, lng: 79.7570 },
    'Sattal': { lat: 29.3524, lng: 79.5317 },
    'Chopta': { lat: 30.4500, lng: 79.1667 },
    'Abbot Mount': { lat: 29.3741, lng: 80.1530 }
};

data.cafes = data.cafes.map(c => {
    const loc = coords[c.location] || coords['Mussoorie'];
    return { ...c, lat: loc.lat + (Math.random()*0.02 - 0.01), lng: loc.lng + (Math.random()*0.02 - 0.01) };
});

data.hotels = data.hotels.map(h => {
    const loc = coords[h.location] || coords['Mussoorie'];
    return { ...h, lat: loc.lat + (Math.random()*0.02 - 0.01), lng: loc.lng + (Math.random()*0.02 - 0.01) };
});

fs.writeFileSync(path, JSON.stringify(data, null, 4));
console.log("Updated cafes.json with lat/lng");
