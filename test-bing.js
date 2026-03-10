const https = require('https');

function search(query) {
    return new Promise((resolve) => {
        const searchUrl = `https://www.bing.com/images/search?q=${encodeURIComponent(query)}`;
        https.get(searchUrl, {
            headers: { 
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                const regex = /murl&quot;:&quot;(https:\/\/[^&"]+\.(jpg|jpeg|png))/g;
                let match;
                const urls = [];
                while ((match = regex.exec(data)) !== null && urls.length < 5) {
                    urls.push(match[1]);
                }
                resolve(urls);
            });
        });
    });
}

search("Cafe Deodar Mussoorie exterior").then(console.log);
