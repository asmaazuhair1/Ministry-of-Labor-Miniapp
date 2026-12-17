/** First two name parts, as shown in the header. */
export function displayName(fullName: string): string {
    return fullName.trim().split(/\s+/).slice(0, 2).join(" ");
}

/**
 * How far the immersive header has collapsed: 0 at the top, 1 once `range` px are scrolled.
 */
export function collapseProgress(scrollY: number, range: number): number {
    if (range <= 0) return 1;
    return Math.min(1, Math.max(0, scrollY / range));
}
