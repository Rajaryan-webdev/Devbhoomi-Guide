import { useState, useEffect } from 'react';

const cache = {};

/**
 * Hook to fetch real images directly from the backend proxy using DuckDuckGo HTML scraping.
 * This simulates Google Maps reviews images without the Google API key cost or CORS issues.
 */
export function useScrapedImages(query, limit = 5, fallbackPhotoGetter) {
    const [images, setImages] = useState(
        Array.from({ length: limit }, (_, i) => fallbackPhotoGetter(i))
    );
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!query) {
            setLoading(false);
            return;
        }

        const cacheKey = `${query}_${limit}`;

        async function fetchImages() {
            if (cache[cacheKey] && cache[cacheKey].length > 0) {
                setImages(cache[cacheKey]);
                setLoading(false);
                return;
            }

            try {
                // Call our local backend proxy scraper!
                const res = await fetch(`http://localhost:3001/api/photos?q=${encodeURIComponent(query)}`);
                const data = await res.json();

                if (data.images && data.images.length > 0) {
                    const urls = data.images;
                    const results = [];
                    // Fill up exactly to `limit` using whatever images we successfully scraped
                    for (let i = 0; i < limit; i++) {
                        results.push(urls[i % urls.length]);
                    }

                    cache[cacheKey] = results;
                    setImages(results);
                    setLoading(false);
                    return;
                }
            } catch (e) {
                console.error("Scraper fetch failed for", query, e);
            }

            // On failure or zero results, use our beautiful local fallback collection
            cache[cacheKey] = Array.from({ length: limit }, (_, i) => fallbackPhotoGetter(i));
            setLoading(false);
        }

        fetchImages();
    }, [query, limit, fallbackPhotoGetter]);

    return { images, loading };
}
