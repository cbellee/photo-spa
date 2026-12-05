/**
 * FaceThumbnail — Renders a circular cropped face thumbnail from the
 * original photo. Uses CSS background-image positioning to zoom into the
 * face bounding-box region without a separate server-side crop endpoint.
 */
import React, { useState, useEffect } from 'react';
import { fetchFace } from '../services/faceService';
import { apiConfig } from '../config/apiConfig';
import type { Face } from '../types';

interface FaceThumbnailProps {
    faceID: string;
    /** Diameter of the circle in pixels. */
    size?: number;
    /** Fallback content rendered while loading or on error. */
    fallback: React.ReactNode;
}

const storageUrl = apiConfig.storageApiEndpoint;

const FaceThumbnail: React.FC<FaceThumbnailProps> = ({
    faceID,
    size = 80,
    fallback,
}) => {
    const [face, setFace] = useState<Face | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!faceID) {
            setError(true);
            return;
        }

        let cancelled = false;
        fetchFace(faceID)
            .then((f) => {
                if (!cancelled) setFace(f);
            })
            .catch(() => {
                if (!cancelled) setError(true);
            });

        return () => { cancelled = true; };
    }, [faceID]);

    if (error || !face) {
        return <>{fallback}</>;
    }

    const { photoRef, bbox } = face;
    const imageUrl = `${storageUrl}/images/${encodeURIComponent(photoRef.collection)}/${encodeURIComponent(photoRef.album)}/${encodeURIComponent(photoRef.name)}`;

    // CSS background positioning math:
    // background-size scales each axis independently so the bbox region
    // maps exactly onto the container dimensions.
    const bgSizeW = 100 / bbox.w;
    const bgSizeH = 100 / bbox.h;

    // background-position: for percentage positioning, the formula is
    // bgPos% = (bbox_edge / (1 - bbox_extent)) * 100
    const bgPosX = bbox.w < 1 ? (bbox.x / (1 - bbox.w)) * 100 : 0;
    const bgPosY = bbox.h < 1 ? (bbox.y / (1 - bbox.h)) * 100 : 0;

    return (
        <div
            style={{
                width: size,
                height: size,
                borderRadius: '50%',
                backgroundImage: `url("${imageUrl}")`,
                backgroundSize: `${bgSizeW}% ${bgSizeH}%`,
                backgroundPosition: `${bgPosX}% ${bgPosY}%`,
                backgroundRepeat: 'no-repeat',
            }}
            aria-label="Face thumbnail"
        />
    );
};

export default FaceThumbnail;
