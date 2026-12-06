/** Web-Mercator helpers for the OpenStreetMap tile maps (no map library). */
export const TILE = 256;

export function project(lat: number, lng: number, zoom: number) {
    const scale = TILE * 2 ** zoom;
    const sin = Math.sin((lat * Math.PI) / 180);
    return {
        x: ((lng + 180) / 360) * scale,
        y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
    };
}

export function unproject(x: number, y: number, zoom: number) {
    const scale = TILE * 2 ** zoom;
    const lng = (x / scale) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * y) / scale;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat, lng };
}

/** Tiles covering a width×height window whose top-left is `origin` (world px). */
export function tilesFor(origin: { x: number; y: number }, width: number, height: number, zoom: number) {
    const count = 2 ** zoom;
    const list: { key: string; url: string; left: number; top: number }[] = [];
    for (let tx = Math.floor(origin.x / TILE); tx <= Math.floor((origin.x + width) / TILE); tx++) {
        for (let ty = Math.floor(origin.y / TILE); ty <= Math.floor((origin.y + height) / TILE); ty++) {
            if (ty < 0 || ty >= count) continue;
            const wrappedX = ((tx % count) + count) % count;
            list.push({
                key: `${zoom}-${tx}-${ty}`,
                url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
                left: tx * TILE - origin.x,
                top: ty * TILE - origin.y,
            });
        }
    }
    return list;
}
