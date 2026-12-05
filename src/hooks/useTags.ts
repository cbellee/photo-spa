import { useState, useEffect, useRef } from 'react';
import { fetchTags } from '../services/photoService';

/** Module-level cache so tags survive component remounts during navigation. */
let cachedTags: Map<string, string[]> | null = null;

export function useTags() {
    const [collectionAlbumData, setCollectionAlbumData] = useState<Map<string, string[]>>(
        () => cachedTags && cachedTags.size > 0 ? cachedTags : new Map(),
    );
    const fetchingRef = useRef(false);

    useEffect(() => {
        // Use the cache only when it has entries; an empty Map
        // from a previous failed/empty fetch must not block a retry.
        if (cachedTags && cachedTags.size > 0) {
            setCollectionAlbumData(cachedTags);
            return;
        }

        if (fetchingRef.current) return;
        fetchingRef.current = true;

        let cancelled = false;

        fetchTags()
            .then((data) => {
                const map = new Map<string, string[]>();
                for (const [collection, albums] of Object.entries(data)) {
                    if (!map.has(collection)) {
                        map.set(collection, albums);
                    }
                }
                if (map.size > 0) {
                    cachedTags = map;
                }
                if (!cancelled) {
                    setCollectionAlbumData(map);
                }
            })
            .catch((error) => {
                console.error('Error fetching tags:', error);
            })
            .finally(() => {
                fetchingRef.current = false;
            });

        return () => { cancelled = true; };
    }, []);

    return { collectionAlbumData };
}

/** Clear the cached tags (useful for testing or forced refresh). */
export function clearTagCache() {
    cachedTags = null;
}
