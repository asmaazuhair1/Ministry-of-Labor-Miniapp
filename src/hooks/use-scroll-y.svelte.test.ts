import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { flushSync } from "svelte";
import { useScrollY, findScrollParent } from "./use-scroll-y.svelte";

function scroller(scrollHeight: number, clientHeight: number) {
    const el = document.createElement("div");
    el.style.overflowY = "auto";
    Object.defineProperty(el, "scrollHeight", { value: scrollHeight });
    Object.defineProperty(el, "clientHeight", { value: clientHeight });
    document.body.appendChild(el);
    const child = document.createElement("div");
    el.appendChild(child);
    return { el, child };
}

describe("findScrollParent", () => {
    it("finds the nearest scrolling ancestor, else the window", () => {
        const { el, child } = scroller(1000, 500);
        expect(findScrollParent(child)).toBe(el);
        expect(findScrollParent(document.createElement("div"))).toBe(window);
        el.remove();
    });

    it("skips overflow containers that cannot actually scroll", () => {
        const { el, child } = scroller(500, 500);
        expect(findScrollParent(child)).toBe(window);
        el.remove();
    });
});

describe("useScrollY", () => {
    beforeEach(() => {
        vi.stubGlobal("requestAnimationFrame", (cb: (time: number) => void) => {
            cb(0);
            return 1;
        });
        vi.stubGlobal("cancelAnimationFrame", () => {});
    });
    afterEach(() => vi.unstubAllGlobals());

    it("tracks the container's scroll position and progress", () => {
        const { el, child } = scroller(1500, 500);
        let scroll!: ReturnType<typeof useScrollY>;
        let detach: void | (() => void) = undefined;
        const cleanup = $effect.root(() => {
            scroll = useScrollY();
            detach = scroll.attach(child);
        });
        flushSync();
        expect(scroll.y).toBe(0);
        expect(scroll.progress).toBe(0);

        el.scrollTop = 250;
        el.dispatchEvent(new Event("scroll"));
        flushSync();
        expect(scroll.y).toBe(250);
        expect(scroll.progress).toBe(0.25);

        (detach as unknown as (() => void) | undefined)?.();
        cleanup();
        el.remove();
    });
});
