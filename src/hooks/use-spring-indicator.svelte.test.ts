import { describe, it, expect } from "vitest";
import { flushSync } from "svelte";
import { useSpringIndicator } from "./use-spring-indicator.svelte";

function box(left: number, width: number): HTMLElement {
    const el = document.createElement("div");
    el.getBoundingClientRect = () =>
        ({ left, right: left + width, width, top: 0, bottom: 40, height: 40, x: left, y: 0 }) as DOMRect;
    return el;
}

describe("useSpringIndicator", () => {
    it("clips the indicator to the active chip (first move is instant)", () => {
        const cleanup = $effect.root(() => {
            const indicator = useSpringIndicator();
            const rail = box(0, 400);
            indicator.moveTo(rail, box(250, 100));
            flushSync();
            expect(indicator.ready).toBe(true);
            expect(indicator.clipPath).toBe("inset(0 50px 0 250px round var(--radius-pill))");
        });
        cleanup();
    });

    it("jumps straight to a new chip when asked for an instant move", () => {
        const cleanup = $effect.root(() => {
            const indicator = useSpringIndicator();
            const rail = box(0, 400);
            indicator.moveTo(rail, box(250, 100));
            indicator.moveTo(rail, box(20, 80), true);
            flushSync();
            expect(indicator.clipPath).toBe("inset(0 300px 0 20px round var(--radius-pill))");
        });
        cleanup();
    });

    it("uses a custom corner radius", () => {
        const cleanup = $effect.root(() => {
            const indicator = useSpringIndicator({ radius: "var(--radius-chip)" });
            indicator.moveTo(box(0, 200), box(50, 60));
            flushSync();
            expect(indicator.clipPath).toBe("inset(0 90px 0 50px round var(--radius-chip))");
        });
        cleanup();
    });

    it("ignores missing elements", () => {
        const cleanup = $effect.root(() => {
            const indicator = useSpringIndicator();
            indicator.moveTo(undefined, null);
            expect(indicator.ready).toBe(false);
        });
        cleanup();
    });
});
