<script lang="ts">
    import { onMount } from "svelte";
    import { appConfig } from "@/config/app.config";
    import { reducedMotion } from "@/utils/motion";

    /*
     * "Embrace" splash. On the app's own light surface, two bundles of threads —
     * teal from the right, gold from the left — sweep in, interlace and wrap the
     * emblem like two arms, then run out along the horizon the ministry's name
     * rests on. The name is revealed in reading direction. On exit the threads are
     * pulled through their own path and the page dissolves into the app, so there is
     * no colour cut. Tap to skip. Reduced motion: static frame, short hold, fade.
     */
    interface Props {
        onDone: () => void;
    }
    const { onDone }: Props = $props();

    const HOLD_MS = 2200; // when the exit starts
    const EXIT_MS = 560;
    const REDUCED_HOLD_MS = 800;

    let leaving = $state(false);
    let done = false;

    function finish() {
        if (done) return;
        done = true;
        leaving = true;
        setTimeout(onDone, reducedMotion() ? 120 : EXIT_MS);
    }

    onMount(() => {
        const timer = setTimeout(finish, reducedMotion() ? REDUCED_HOLD_MS : HOLD_MS);
        return () => clearTimeout(timer);
    });

    /* Threads, in a 480×640 canvas centred on the emblem. */
    const CX = 240;
    const CY = 320;
    const COUNT = 6;
    function thread(side: 1 | -1, i: number) {
        const r = 90 + i * 8 + (side === 1 ? 0 : 4);
        const edge = CX + side * 300;
        const near = CX + side * 150;
        const far = CX + side * 180;
        const topY = CY - r - 20 - i * 34;
        const endY = CY + 92 + i * 9;
        const sweep = side === 1 ? 0 : 1;
        return (
            `M${edge} ${topY} C${far} ${topY} ${near} ${CY - r} ${CX} ${CY - r} ` +
            `A${r} ${r} 0 0 ${sweep} ${CX} ${CY + r} ` +
            `C${near} ${CY + r} ${far} ${endY} ${edge} ${endY}`
        );
    }
    const THREADS = Array.from({ length: COUNT }, (_, i) => [
        { d: thread(1, i), gold: false, i },
        { d: thread(-1, i), gold: true, i },
    ]).flat();
</script>

<div
    class="splash fixed inset-0 z-[60] flex justify-center bg-surface {leaving ? 'is-leaving' : ''}"
    role="presentation"
    onclick={finish}
>
    <div class="relative w-full max-w-[480px] overflow-hidden">
        <span class="glow" aria-hidden="true"></span>

        <!-- Threads -->
        <svg
            class="canvas pointer-events-none absolute left-1/2 h-[640px] w-[480px]"
            viewBox="0 0 480 640"
            fill="none"
            aria-hidden="true"
        >
            {#each THREADS as t (t.d)}
                <path
                    class="thread"
                    d={t.d}
                    pathLength="1"
                    stroke={t.gold ? "var(--color-secondary)" : "var(--color-primary)"}
                    stroke-width={t.i === 0 ? 2 : 1.25}
                    stroke-linecap="round"
                    style="--o:{[0.9, 0.6, 0.44, 0.32, 0.22, 0.14][t.i]}; --i:{t.i}"
                />
            {/each}
        </svg>

        <!-- Emblem -->
        <div class="emblem absolute left-1/2 grid h-[148px] w-[148px] place-items-center">
            <img
                src="/logo.png"
                alt="شعار وزارة العمل والشؤون الاجتماعية"
                draggable="false"
                class="h-[124px] w-[124px] object-contain"
            />
        </div>

        <!-- Name -->
        <div class="words absolute inset-x-0 px-gutter text-center">
            <h1 class="name text-title-2 text-on-surface">{appConfig.metadata.ministryName}</h1>
            <p class="country mt-2 text-caption text-on-surface-variant">{appConfig.metadata.country}</p>
        </div>
    </div>
</div>

<style>
    .splash {
        --y: 42%;
        transition: opacity 300ms var(--ease-standard) 260ms;
    }
    .glow {
        position: absolute;
        left: 50%;
        top: var(--y);
        width: 520px;
        height: 520px;
        transform: translate(-50%, -50%);
        background: radial-gradient(
            circle,
            color-mix(in srgb, var(--color-primary-container) 60%, transparent),
            transparent 68%
        );
        animation: fade 1400ms var(--ease-standard) both;
    }
    .canvas {
        top: var(--y);
        transform: translate(-50%, -50%);
    }
    .thread {
        opacity: var(--o);
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 0;
        animation: weave 1300ms cubic-bezier(0.45, 0.05, 0.15, 1) calc(var(--i) * 70ms) both;
        transition:
            stroke-dashoffset 520ms var(--ease-accelerate),
            opacity 520ms var(--ease-standard);
    }
    .emblem {
        top: var(--y);
        transform: translate(-50%, -50%);
        animation: arrive 800ms var(--ease-decelerate) 520ms both;
        transition:
            opacity 360ms var(--ease-standard),
            scale 520ms var(--ease-standard);
    }
    .words {
        top: calc(var(--y) + 176px);
        transition: opacity 260ms var(--ease-standard);
    }
    .name {
        animation: read 800ms var(--ease-standard) 1000ms both;
    }
    .country {
        animation: fade 500ms var(--ease-standard) 1450ms both;
    }

    /* Exit: threads are pulled through, emblem and words let go, page dissolves. */
    .is-leaving {
        opacity: 0;
        pointer-events: none;
    }
    .is-leaving .thread {
        animation: none;
        stroke-dashoffset: -1.01;
        opacity: 0;
    }
    .is-leaving .emblem {
        opacity: 0;
        scale: 1.06;
    }
    .is-leaving .words {
        opacity: 0;
    }

    @keyframes weave {
        from {
            stroke-dashoffset: 1.01;
        }
    }
    @keyframes arrive {
        from {
            opacity: 0;
            scale: 0.9;
        }
    }
    @keyframes read {
        from {
            clip-path: inset(-20% 0 -30% 100%);
        }
        to {
            clip-path: inset(-20% 0 -30% 0);
        }
    }
    @keyframes fade {
        from {
            opacity: 0;
        }
    }

    @media (max-height: 560px) {
        .splash {
            --y: 38%;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .glow,
        .thread,
        .emblem,
        .name,
        .country {
            animation: none;
            transition: none;
        }
        .splash {
            transition: opacity 120ms linear;
        }
    }
</style>
