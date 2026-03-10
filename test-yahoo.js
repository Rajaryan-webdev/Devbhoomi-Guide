const https = require('https');

function search(query) {
    return new Promise((resolve) => {
        const searchUrl = `https://images.search.yahoo.com/search/images?p=${encodeURIComponent(query)}`;
        https.get(searchUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                const regex = /<img src='([^']+)'/g;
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

search("Cafe Deodar Mussoorie").then(console.log);
