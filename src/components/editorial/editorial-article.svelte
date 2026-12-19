<script lang="ts">
    import type { Snippet } from "svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import { formatArabicDay, formatArabicMonth, formatArabicYear } from "@/utils/format.util";
    import { reducedMotion, rise, stagger } from "@/utils/motion";

    /*
     * Article page shared by news and announcement details: the day on the horizon.
     * The photo ends in a level horizon that swells round the day, the way the bottom
     * navigation swells round its active tab. The month and year sit beside it, then
     * the headline and plain text on the open page.
     * Arrival: the photo settles from a slow zoom, a gold thread is drawn from the
     * day's side along the horizon, the day lands and its ring closes. Paragraphs
     * surface as they are reached, and the same horizon, small, closes the article.
     * Afterwards only the photo keeps a very slow drift.
     */
    interface Props {
        id: string;
        /** View-transition namespace, e.g. "news" → news-photo-{id}, news-title-{id}. */
        kind: string;
        title: string;
        date: string;
        lead?: string;
        body?: string;
        image?: string;
        icon: string;
        children?: Snippet;
    }

    const uid = $props.id();
    const { id, kind, title, date, lead, body, image, icon, children }: Props = $props();

    // The summary opens the text; the body follows.
    const paragraphs = $derived([lead ?? "", ...(body ?? "").split(/\n+/)].map((s) => s.trim()).filter(Boolean));

    // Drawn right to left at a fixed size and pinned to the right edge, so it never distorts.
    const HORIZON = "M508 44 C470 44 468 4 430 4 C392 4 390 44 352 44 H0";

    /** Marks a node once it is reached, so its CSS transition plays. */
    function reveal(node: HTMLElement | SVGElement) {
        if (typeof IntersectionObserver === "undefined") {
            node.dataset.seen = "true";
            return;
        }
        const io = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            node.dataset.seen = "true";
            io.disconnect();
        });
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }

    // Scroll: parallax offset + reading progress.
    let parallax = $state(0);
    let progress = $state(0);
    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const y = window.scrollY;
            parallax = reducedMotion() ? 0 : Math.min(y, 320) * 0.35;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress = max > 0 ? Math.min(1, y / max) : 0;
            ticking = false;
        });
    }
</script>

<svelte:window onscroll={onScroll} />

<!-- Reading progress under the sticky header -->
<div class="fixed top-16 inset-x-0 z-20 flex justify-center pointer-events-none" aria-hidden="true">
    <span class="block w-full max-w-[480px] h-0.5">
        <span class="block h-full bg-primary origin-right" style="transform: scaleX({progress})"></span>
    </span>
</div>

<article>
    <!-- Photo and horizon -->
    <div class="relative">
        <div class="relative h-[300px] overflow-hidden bg-primary-container">
            {#if image}
                <div class="absolute inset-0 will-change-transform" style="transform: translateY({parallax}px)">
                    <img
                        src={image}
                        alt=""
                        draggable="false"
                        class="photo h-full w-full object-cover"
                        style="view-transition-name: {kind}-photo-{id}"
                    />
                </div>
            {:else}
                <LatticePattern tile={36} class="absolute inset-0 w-full h-full text-primary/10" />
                <span class="absolute inset-0 grid place-items-center pb-10">
                    <IconFrame {icon} size="xl" class="bg-surface-container" />
                </span>
            {/if}

            <svg
                class="pointer-events-none absolute right-0 -bottom-px h-[60px] w-[480px] max-w-none"
                viewBox="0 0 480 60"
                fill="none"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="{uid}-thread" x1="480" x2="130" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stop-color="var(--color-secondary)" />
                        <stop offset="0.4" stop-color="var(--color-secondary)" />
                        <stop offset="1" stop-color="var(--color-secondary)" stop-opacity="0" />
                    </linearGradient>
                </defs>
                <path d="{HORIZON} V60 H508 Z" fill="var(--color-surface)" />
                <path class="thread" d={HORIZON} stroke="url(#{uid}-thread)" stroke-width="1.75" pathLength="1" />
            </svg>
        </div>

        <!-- Date: the day on the horizon, month and year beside it -->
        <time
            datetime={date}
            class="absolute start-5 -bottom-1.5 flex items-end gap-3"
            style="view-transition-name: {kind}-date-{id}"
        >
            <span class="day relative grid h-[54px] w-[54px] place-items-center rounded-full bg-surface-container">
                <svg
                    class="absolute inset-0 h-full w-full -rotate-90"
                    viewBox="0 0 54 54"
                    fill="none"
                    aria-hidden="true"
                >
                    <circle class="ring" cx="27" cy="27" r="26" pathLength="1" />
                </svg>
                <span class="text-[20px] leading-none font-bold text-primary tabular-nums">{formatArabicDay(date)}</span
                >
            </span>
            <span
                class="when relative top-1.5 text-[12px] leading-[18px] font-bold text-on-surface-variant tabular-nums"
            >
                {formatArabicMonth(date)}
                {formatArabicYear(date)}
            </span>
        </time>
    </div>

    <div class="px-gutter pt-8 pb-10">
        <h1
            class="text-[16px] leading-[26px] font-bold text-on-surface text-pretty"
            style="view-transition-name: {kind}-title-{id}"
        >
            {title}
        </h1>

        {#each paragraphs as paragraph, i (i)}
            <p
                use:reveal
                class="para {i ? 'mt-4' : 'mt-3'} text-[14px] leading-[26px] text-on-surface-variant text-pretty"
                style:--i={i}
            >
                {paragraph}
            </p>
        {/each}

        {#if children}
            <div class="mt-8 flex flex-col gap-section" in:rise={{ delay: stagger(4) }}>
                {@render children()}
            </div>
        {/if}

        <!-- The horizon again, small: the article ends here -->
        <svg
            use:reveal
            class="end mx-auto mt-10 block"
            width="112"
            height="16"
            viewBox="0 0 112 16"
            fill="none"
            aria-hidden="true"
        >
            <path d="M112 14 H74 C64 14 64 3 56 3 C48 3 48 14 38 14 H0" pathLength="1" />
            <circle cx="56" cy="11" r="2" />
        </svg>
    </div>
</article>

<style>
    .photo {
        animation:
            settle 1600ms var(--ease-decelerate) both,
            drift 22s ease-in-out 1600ms infinite alternate;
    }

    .thread {
        stroke-dasharray: 1;
        animation: draw 1400ms var(--ease-standard) 250ms both;
    }

    /* ---------- The day ---------- */
    .day {
        box-shadow: 0 6px 16px color-mix(in srgb, var(--color-primary) 14%, transparent);
        animation: land 700ms var(--ease-spring) 350ms both;
    }
    .ring {
        stroke: var(--color-secondary);
        stroke-width: 1.5;
        stroke-linecap: round;
        stroke-dasharray: 1;
        animation: draw 900ms var(--ease-standard) 700ms both;
    }
    .when {
        animation: slip 600ms var(--ease-decelerate) 800ms both;
    }

    /* ---------- The text ---------- */
    .para {
        opacity: 0;
        transform: translateY(12px);
        transition:
            opacity 800ms var(--ease-decelerate),
            transform 800ms var(--ease-decelerate);
        transition-delay: calc(350ms + min(var(--i), 3) * 140ms);
    }
    .para:global([data-seen]) {
        opacity: 1;
        transform: none;
    }

    /* ---------- The end ---------- */
    .end path {
        stroke: var(--color-secondary);
        stroke-width: 1.5;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        opacity: 0;
        transition:
            stroke-dashoffset 1100ms var(--ease-standard) 900ms,
            opacity 200ms linear 900ms;
    }
    .end circle {
        fill: var(--color-primary);
        opacity: 0;
        transform: translateY(-8px);
        transition:
            opacity 400ms var(--ease-decelerate) 1700ms,
            transform 600ms var(--ease-spring) 1700ms;
    }
    .end:global([data-seen]) path {
        stroke-dashoffset: 0;
        opacity: 0.7;
    }
    .end:global([data-seen]) circle {
        opacity: 1;
        transform: none;
    }

    @keyframes settle {
        from {
            transform: scale(1.16);
        }
        to {
            transform: scale(1.04);
        }
    }
    @keyframes drift {
        from {
            transform: scale(1.04);
        }
        to {
            transform: scale(1.09) translateX(1.5%);
        }
    }
    @keyframes draw {
        from {
            stroke-dashoffset: 1;
        }
        to {
            stroke-dashoffset: 0;
        }
    }
    @keyframes land {
        from {
            opacity: 0;
            transform: translateY(-14px) scale(0.8);
        }
    }
    @keyframes slip {
        from {
            opacity: 0;
            transform: translateX(10px);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .photo,
        .thread,
        .day,
        .ring,
        .when {
            animation: none;
        }
        .para,
        .end path,
        .end circle {
            transition: none;
        }
    }
</style>
