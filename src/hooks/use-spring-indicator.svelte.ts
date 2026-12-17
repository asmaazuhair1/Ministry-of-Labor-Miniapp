import { Spring, prefersReducedMotion } from "svelte/motion";

const LEAD = { stiffness: 0.22, damping: 0.72 };
const TRAIL = { stiffness: 0.12, damping: 0.68 };

/**
 * A "liquid" sliding indicator for chips and tabs.
 *
 * Put the chips inside a `rail` (position: relative, width: max-content) together with one
 * absolutely positioned indicator element covering the whole rail. Apply `clipPath` to that
 * indicator: only `clip-path` changes, so nothing reflows.
 *
 * The leading edge moves faster than the trailing edge, so the pill stretches while it travels.
 */
export function useSpringIndicator(options: { radius?: string } = {}) {
    const radius = options.radius ?? "var(--radius-pill)";
    const left = new Spring(0, LEAD);
    const right = new Spring(0, TRAIL);
    let ready = $state(false);

    function moveTo(rail: HTMLElement | undefined, target: HTMLElement | null | undefined, instant = false) {
        if (!rail || !target) return;
        const railBox = rail.getBoundingClientRect();
        const box = target.getBoundingClientRect();
        const nextLeft = box.left - railBox.left;
        const nextRight = railBox.right - box.right;

        const movingLeft = nextLeft < left.current;
        Object.assign(left, movingLeft ? LEAD : TRAIL);
        Object.assign(right, movingLeft ? TRAIL : LEAD);

        const skip = instant || !ready || prefersReducedMotion.current;
        left.set(nextLeft, { instant: skip });
        right.set(nextRight, { instant: skip });
        ready = true;
    }

    const clipPath = $derived(
        `inset(0 ${Math.max(0, right.current)}px 0 ${Math.max(0, left.current)}px round ${radius})`,
    );

    return {
        get clipPath() {
            return clipPath;
        },
        get ready() {
            return ready;
        },
        moveTo,
    };
}
