const https = require('https');

function search(query) {
    return new Promise((resolve) => {
        const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
        https.get(searchUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                const regex = /src="\/\/external-content\.duckduckgo\.com\/iu\/\?u=([^&"]+)/g;
                let match;
                const urls = [];
                while ((match = regex.exec(data)) !== null && urls.length < 5) {
                    urls.push(decodeURIComponent(match[1]));
                }
                resolve(urls);
            });
        });
    });
}

async function run() {
    const res = await search("Cafe Deodar Mussoorie tripadvisor");
    console.log(res);
}

run();
