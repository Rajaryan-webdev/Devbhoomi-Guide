import { useState, useEffect } from 'react';

// Cache to avoid hitting API repeatedly for the same query
const cache = {};

/**
 * Fetches real images of a location from Wikimedia Commons API
 * as a free, CORS-friendly alternative to Google Maps scraping.
 */
export function useWikiImages(query, limit = 5, fallbackPhotoGetter) {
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
                // Search Wikimedia Commons for images related to the place
                // ns=6 means Files/Images namespace
                // format=json&origin=* handles CORS natively
                const cleanQuery = query.replace(/[^a-zA-Z0-9 ]/g, " ");
                const searchQ = encodeURIComponent(cleanQuery + " Uttarakhand");
                const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${searchQ}&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url&format=json&origin=*`;

                const res = await fetch(url);
                const data = await res.json();

                if (data.query && data.query.pages) {
                    const pages = Object.values(data.query.pages);

                    // Filter out non-photos (svgs, maps, logos, audio)
                    const urls = pages
                        .filter(p => !p.title.toLowerCase().includes('.svg'))
                        .filter(p => !p.title.toLowerCase().includes('map'))
                        .filter(p => !p.title.toLowerCase().includes('logo'))
                        .map(p => p.imageinfo?.[0]?.url)
                        .filter(Boolean);

                    if (urls.length > 0) {
                        // Fill up array to exactly `limit` size, repeating if necessary
                        const results = [];
                        for (let i = 0; i < limit; i++) {
                            results.push(urls[i % urls.length]);
                        }

                        cache[cacheKey] = results;
                        setImages(results);
                        setLoading(false);
                        return;
                    }
                }
            } catch (e) {
                console.error("Wikimedia fetch failed for", query, e);
            }

            // On failure or no results, retain the curated fallbacks generated initially
            cache[cacheKey] = Array.from({ length: limit }, (_, i) => fallbackPhotoGetter(i));
            setLoading(false);
        }

        fetchImages();
    }, [query, limit, fallbackPhotoGetter]);

    return { images, loading };
}
