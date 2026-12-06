/**
 * Shrinks a photo until it fits under `maxBytes`: first by lowering JPEG quality,
 * then by scaling down. Files already small enough, or anything the browser can't
 * decode, come back unchanged.
 */
export async function compressImageToSize(file: File, maxBytes: number, maxSide = 1600): Promise<File> {
    if (file.size <= maxBytes || typeof document === "undefined" || typeof createImageBitmap === "undefined")
        return file;

    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        return file;
    }

    const canvas = document.createElement("canvas");
    const toBlob = (q: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
    let scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    let best: Blob | null = null;

    for (let pass = 0; pass < 5; pass++) {
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) break;
        ctx.fillStyle = "#fff"; // JPEG has no transparency
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        for (const quality of [0.85, 0.72, 0.6, 0.48]) {
            best = await toBlob(quality);
            if (best && best.size <= maxBytes) break;
        }
        if (best && best.size <= maxBytes) break;
        scale *= 0.75;
    }
    bitmap.close();

    if (!best || best.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([best], name, { type: "image/jpeg", lastModified: Date.now() });
}
