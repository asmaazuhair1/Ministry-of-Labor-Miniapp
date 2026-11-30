<script lang="ts">
    import { Tween } from "svelte/motion";
    import { fade } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import { unreadCount } from "@/store/notifications-state";
    import { duration, easing, pop, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";

    /*
     * "Horizon" greeting — no box: the sky of this moment, ending in a soft curved
     * horizon. A sun (or a moon at night) travels the curve from the right to where
     * the day really is, leaving a thin lit trail. The emblem keeps the splash's two
     * embracing threads. Everything plays once and settles.
     */
    interface Props {
        name: string;
    }
    const { name }: Props = $props();

    const now = new Date();
    const hours = now.getHours() + now.getMinutes() / 60;
    const salutation = hours >= 4 && hours < 12 ? "صباح الخير" : "مساء الخير";
    const isDay = hours >= 6 && hours < 18;
    const today = new Intl.DateTimeFormat("ar-IQ", { weekday: "long", day: "numeric", month: "long" }).format(now);

    // Where the sun/moon is along its path (0 = rising, right → 1 = setting, left),
    // kept off the very edges so it is always fully visible.
    const raw = isDay ? (hours - 6) / 12 : ((hours + 6) % 24) / 12;
    const at = 0.06 + raw * 0.88;

    const p = new Tween(reducedMotion() ? at : 0.02, { duration: 1500, easing: easing("decelerate") });
    $effect(() => {
        p.set(at, { delay: reducedMotion() ? 0 : 250, duration: reducedMotion() ? 0 : 1500 });
    });

    /* Horizon: a quadratic hill in a 100×40 box (x is linear along it). */
    const EDGE = 34;
    const CREST = -14;
    const yAt = (t: number) => EDGE * ((1 - t) ** 2 + t ** 2) + 2 * t * (1 - t) * CREST;
    const HILL = `M0 ${EDGE} Q50 ${CREST} 100 ${EDGE}`;

    // Mask reveal: content slides up from behind its own clip box.
    function reveal(node: Element, { delay = 0 } = {}) {
        if (reducedMotion()) return fade(node, { duration: 120 });
        return {
            delay,
            duration: duration("slow"),
            easing: easing("decelerate"),
            css: (t: number) => `transform: translateY(${(1 - t) * 105}%)`,
        };
    }
</script>

<header class="sky relative -mx-gutter -mt-5 overflow-hidden px-gutter pt-5 {isDay ? 'is-day' : 'is-night'}">
    <div class="relative z-10 flex items-center gap-3.5">
        <!-- Emblem in its embrace -->
        <span class="relative grid h-[60px] w-[60px] shrink-0 place-items-center" aria-hidden="true">
            <svg class="absolute inset-0 h-full w-full" viewBox="0 0 60 60" fill="none" stroke-linecap="round">
                <path
                    class="arm"
                    pathLength="1"
                    d="M58 4 C48 1 40 3 30 3 A27 27 0 0 0 30 57"
                    stroke="var(--color-primary)"
                    stroke-width="1.5"
                />
                <path
                    class="arm"
                    pathLength="1"
                    d="M2 4 C12 1 20 3 30 3 A27 27 0 0 1 30 57"
                    stroke="var(--color-secondary)"
                    stroke-width="1.5"
                />
            </svg>
            <img src="/logo.png" alt="" draggable="false" class="h-11 w-11 object-contain" />
        </span>

        <div class="min-w-0 flex-1">
            <p class="text-body text-on-surface-variant" in:rise|global={{ delay: stagger(1), y: 8 }}>{salutation}</p>
            <h1 class="overflow-hidden text-title-1 text-on-surface">
                <span class="block truncate" in:reveal={{ delay: reducedMotion() ? 0 : 220 }}>{name}</span>
            </h1>
            <p class="text-caption text-on-surface-variant" in:rise|global={{ delay: stagger(6), y: 8 }}>{today}</p>
        </div>

        <button
            type="button"
            onclick={() => go("/notifications")}
            aria-label={$unreadCount ? `الإشعارات، ${$unreadCount} غير مقروءة` : "الإشعارات"}
            class="pressable relative grid h-12 w-12 shrink-0 place-items-center rounded-frame bg-surface-container text-on-surface shadow-e1 active:bg-primary-container"
        >
            <span class={$unreadCount ? "bell-ring" : ""}><AppIcon name="bell" size={22} /></span>
            {#if $unreadCount}
                <span
                    class="absolute -top-1.5 -end-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-secondary px-1 text-caption font-bold leading-none text-on-secondary tabular-nums ring-2 ring-surface"
                    in:pop|global={{ delay: reducedMotion() ? 0 : 520 }}
                    aria-hidden="true">{$unreadCount}</span
                >
            {/if}
        </button>
    </div>

    <!-- Horizon -->
    <div class="relative -mx-gutter mt-4 h-10" aria-hidden="true">
        <span class="halo absolute" style="left:{(1 - p.current) * 100}%; top:{yAt(p.current)}px"></span>
        <svg class="absolute inset-0 h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">
            <path d="{HILL} V40 H0 Z" fill="var(--color-surface)" />
            <path
                d={HILL}
                stroke="var(--color-on-surface)"
                stroke-opacity="0.12"
                stroke-width="1"
                vector-effect="non-scaling-stroke"
            />
        </svg>
        <!-- Lit trail: what has passed of the day / night -->
        <svg
            class="absolute inset-0 h-full w-full"
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            fill="none"
            style="clip-path: inset(-4px 0 0 {(1 - p.current) * 100}%)"
        >
            <path d={HILL} class="trail" stroke-width="1.75" vector-effect="non-scaling-stroke" />
        </svg>
        <span class="body absolute" style="left:{(1 - p.current) * 100}%; top:{yAt(p.current)}px"></span>
    </div>
</header>

<style>
    .sky {
        --light: var(--color-secondary);
        --tint: color-mix(in srgb, var(--color-secondary-container) 85%, var(--color-surface));
        background: linear-gradient(to bottom, var(--color-surface), var(--tint));
    }
    .is-night {
        --light: var(--color-primary);
        --tint: color-mix(in srgb, var(--color-primary-container) 90%, var(--color-surface));
    }
    .arm {
        stroke-dasharray: 1 1.02;
        animation: embrace 1100ms cubic-bezier(0.45, 0.05, 0.15, 1) 120ms both;
    }
    .trail {
        stroke: var(--light);
    }
    .halo {
        width: 120px;
        height: 120px;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: radial-gradient(circle, color-mix(in srgb, var(--light) 28%, transparent), transparent 68%);
        animation: glow 6s ease-in-out 2s infinite;
    }
    .body {
        width: 14px;
        height: 14px;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: var(--light);
        box-shadow: 0 0 0 4px var(--color-surface);
    }
    /* Night: a crescent, cut by the surface colour. */
    .is-night .body {
        background: radial-gradient(circle at 25% 35%, var(--color-surface) 46%, var(--light) 50%);
    }
    .bell-ring {
        display: inline-block;
        transform-origin: 50% 2px;
        animation: ring var(--duration-hero) var(--ease-standard) 900ms 1 both;
    }
    @keyframes embrace {
        from {
            stroke-dashoffset: 1.01;
        }
    }
    @keyframes glow {
        50% {
            opacity: 0.55;
        }
    }
    @keyframes ring {
        0%,
        100% {
            transform: rotate(0);
        }
        25% {
            transform: rotate(-10deg);
        }
        50% {
            transform: rotate(7deg);
        }
        75% {
            transform: rotate(-3deg);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .arm,
        .halo,
        .bell-ring {
            animation: none;
        }
    }
</style>
