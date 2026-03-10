const https = require('https');

async function fetchImages(query) {
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + ' uttarakhand photo')}`;
    
    https.get(searchUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            // regex to find src="//external-content.duckduckgo.com..."
            const regex = /src="\/\/external-content\.duckduckgo\.com\/iu\/\?u=([^&]+)/g;
            let match;
            const urls = [];
            while ((match = regex.exec(data)) !== null && urls.length < 5) {
                urls.push(decodeURIComponent(match[1]));
            }
            console.log(urls);
        });
    });
}

fetchImages('Cafe By The Way Mussoorie');
