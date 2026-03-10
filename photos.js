const express = require('express');
const google = require('googlethis');
const router = express.Router();

const cache = {}; // Simple in-memory cache

router.get('/', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: 'Query required' });

    // Check cache
    if (cache[query]) {
        return res.json({ images: cache[query] });
    }

    try {
        const options = {
            page: 0,
            safe: false,
            additional_params: {
                hl: 'en'
            }
        };

        // This hits Google explicitly for location images (maps/reviews images usually show up top)
        const response = await google.image(`${query} uttarakhand exterior interior photos`, options);

        let urls = [];
        if (response && response.length > 0) {
            urls = response.slice(0, 10).map(img => img.url).filter(Boolean);
        }

        cache[query] = urls;
        res.json({ images: urls });

    } catch (error) {
        console.error('Error in google search for images:', error.message);
        res.status(500).json({ error: 'Failed to fetch images' });
    }
});

module.exports = router;
