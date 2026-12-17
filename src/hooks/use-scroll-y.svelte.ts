import type { Attachment } from "svelte/attachments";

/**
 * Finds the element that actually scrolls this page, or the window.
 * An ancestor only counts if it can scroll (overflow auto/scroll AND taller content):
 * the shell's `main` has `overflow-y: auto` but grows with its content, so the document scrolls.
 */
export function findScrollParent(node: HTMLElement | null): HTMLElement | Window {
    let el = node?.parentElement ?? null;
    while (el) {
        const { overflowY } = getComputedStyle(el);
        if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 1) return el;
        el = el.parentElement;
    }
    return window;
}

function readScroll(target: HTMLElement | Window) {
    if (target instanceof Window) {
        const doc = document.documentElement;
        return { y: target.scrollY, max: Math.max(0, doc.scrollHeight - target.innerHeight) };
    }
    return { y: target.scrollTop, max: Math.max(0, target.scrollHeight - target.clientHeight) };
}

/**
 * Scroll position of the page's scroll container, updated at most once per frame.
 * Attach it to any element inside the page: `<div {@attach scroll.attach}>`.
 * `progress` is 0 at the top and 1 at the bottom.
 */
export function useScrollY() {
    let y = $state(0);
    let max = $state(0);

    const attach: Attachment<HTMLElement> = (node) => {
        const target = findScrollParent(node);
        let frame = 0;

        const measure = () => {
            frame = 0;
            const next = readScroll(target);
            y = next.y;
            max = next.max;
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(measure);
        };

        measure();
        target.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        return () => {
            target.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    };

    return {
        get y() {
            return y;
        },
        get progress() {
            return max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        },
        attach,
    };
}
