<script lang="ts">
    import { onMount } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { PRIVACY_CHAPTERS } from "@/config/demo/legal.demo";
    import { formatArabicNumber } from "@/utils/format.util";
    import { reducedMotion, rise, stagger } from "@/utils/motion";

    /*
     * "Your data's thread". A seal draws itself beside the title, then one thread runs
     * down the reading side with a stop per chapter. As the citizen reads, the thread
     * fills in primary up to the reading line, each stop it reaches lights up with a
     * brief gold ring, and the chapter under the reading line rises into a white card.
     */
    const total = PRIVACY_CHAPTERS.length;

    let list = $state<HTMLElement | null>(null);
    let current = $state(0);
    let fill = $state(0);
    let ticking = false;

    function measure() {
        ticking = false;
        if (!list) return;
        const line = window.innerHeight * 0.45;
        const items = [...list.querySelectorAll<HTMLElement>("[data-chapter]")];
        let at = 0;
        items.forEach((el, i) => {
            if (el.getBoundingClientRect().top < line) at = i;
        });
        const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
        current = bottom ? items.length - 1 : at;

        const box = list.getBoundingClientRect();
        fill = bottom ? 1 : Math.min(Math.max((line - box.top) / box.height, 0), 1);
    }
    function schedule() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(measure);
    }
    onMount(measure);
</script>

<svelte:window onscroll={schedule} onresize={schedule} />

<div class="px-gutter pt-8 pb-12">
    <!-- Title + seal -->
    <header class="flex items-center gap-4" in:rise>
        <div class="min-w-0 flex-1">
            <p class="text-label text-secondary">خصوصيتك</p>
            <h1 class="mt-1 text-title-1 text-on-surface">
                بياناتك،<br /><span class="text-primary">وكيف نتعامل معها</span>
            </h1>
            <p class="mt-2 text-caption text-on-surface-muted">
                {formatArabicNumber(total)} بنود · قراءة في دقيقتين
            </p>
        </div>
        <svg class="seal h-[84px] w-[84px] shrink-0" viewBox="0 0 84 84" fill="none" aria-hidden="true">
            <circle cx="42" cy="42" r="38" class="ring" pathLength="1" />
            <circle cx="42" cy="42" r="29" class="ring inner" pathLength="1" />
            <path d="M42 24 L55 29 V40 C55 49 49.5 55 42 59 C34.5 55 29 49 29 40 V29 Z" class="shield" pathLength="1" />
            <path d="M36.5 41.5 L40.5 45.5 L48 37.5" class="tick" pathLength="1" />
            <g class="orbit">
                <circle cx="42" cy="4" r="3.5" class="sun" />
            </g>
        </svg>
    </header>

    <!-- The thread -->
    <ol class="relative mt-8" bind:this={list} style="--fill:{fill}">
        <span class="rail" aria-hidden="true"></span>
        <span class="rail lit-rail" aria-hidden="true"></span>

        {#each PRIVACY_CHAPTERS as chapter, i (chapter.title)}
            {@const reached = i <= current}
            <li data-chapter class="relative flex gap-3 pb-4" in:rise={{ delay: reducedMotion() ? 0 : stagger(i + 2) }}>
                <span class="stop {reached ? 'is-reached' : ''}" aria-hidden="true">
                    <span class="tabular-nums">{formatArabicNumber(i + 1)}</span>
                </span>
                <article class="page min-w-0 flex-1 {i === current ? 'is-current' : ''}">
                    <p class="sr-only">البند {i + 1} من {total}</p>
                    <h2 class="flex items-center gap-2 text-[16px] leading-[24px] font-bold text-on-surface">
                        <AppIcon name={chapter.icon} size={18} class="shrink-0 text-primary" />
                        {chapter.title}
                    </h2>
                    {#each chapter.paragraphs as paragraph, k (k)}
                        <p class="mt-2 text-[14px] leading-[26px] text-on-surface-variant">{paragraph}</p>
                    {/each}
                </article>
            </li>
        {/each}

        <li class="relative flex items-center gap-3" in:rise={{ delay: reducedMotion() ? 0 : stagger(total + 2) }}>
            <span class="stop end {fill >= 1 ? 'is-reached' : ''}" aria-hidden="true">
                <AppIcon name="check" size={16} weight="bold" />
            </span>
            <p class="text-label text-on-surface-variant">شكراً لثقتك.</p>
        </li>
    </ol>
</div>

<style>
    /* ---- Seal: draws itself once, then a gold point keeps a slow orbit. */
    .seal .ring {
        stroke: var(--color-outline-variant);
        stroke-width: 1.5;
        stroke-dasharray: 1;
        animation: draw 1200ms var(--ease-standard) both;
    }
    .seal .inner {
        stroke: color-mix(in srgb, var(--color-primary) 30%, transparent);
        stroke-dasharray: 0.02 0.03;
        animation: none;
    }
    .seal .shield {
        stroke: var(--color-primary);
        stroke-width: 2.25;
        stroke-linejoin: round;
        fill: var(--color-primary-container);
        stroke-dasharray: 1;
        animation:
            draw 1100ms var(--ease-standard) 200ms both,
            tint 600ms var(--ease-standard) 900ms both;
    }
    .seal .tick {
        stroke: var(--color-secondary);
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1;
        animation: draw 500ms var(--ease-decelerate) 1150ms both;
    }
    .seal .sun {
        fill: var(--color-secondary);
    }
    .seal .orbit {
        transform-origin: 42px 42px;
        animation: orbit 14s linear infinite;
    }
    @keyframes draw {
        from {
            stroke-dashoffset: 1;
        }
        to {
            stroke-dashoffset: 0;
        }
    }
    @keyframes tint {
        from {
            fill-opacity: 0;
        }
        to {
            fill-opacity: 1;
        }
    }
    @keyframes orbit {
        to {
            transform: rotate(360deg);
        }
    }

    /* ---- Thread: a quiet rail, filled in primary up to the reading line. */
    .rail {
        position: absolute;
        inset-inline-start: 15px;
        top: 16px;
        bottom: 16px;
        width: 2px;
        border-radius: 2px;
        background: var(--color-outline-variant);
    }
    .lit-rail {
        background: var(--color-primary);
        transform-origin: top;
        transform: scaleY(var(--fill));
        transition: transform 120ms linear;
    }

    .stop {
        position: relative;
        z-index: 1;
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        margin-top: 14px;
        flex-shrink: 0;
        border-radius: 50%;
        border: 2px solid var(--color-outline-variant);
        background: var(--color-surface);
        color: var(--color-on-surface-muted);
        font-size: 13px;
        font-weight: 700;
        transition:
            background-color var(--duration-slow) var(--ease-standard),
            border-color var(--duration-slow) var(--ease-standard),
            color var(--duration-slow) var(--ease-standard);
    }
    .stop.end {
        margin-top: 0;
    }
    .stop.is-reached {
        border-color: var(--color-primary);
        background: var(--color-primary);
        color: var(--color-on-primary);
    }
    /* A gold ring breathes out once when a stop is reached. */
    .stop::after {
        content: "";
        position: absolute;
        inset: -2px;
        border-radius: 50%;
        border: 2px solid var(--color-secondary);
        opacity: 0;
    }
    .stop.is-reached::after {
        animation: ring 900ms var(--ease-decelerate) both;
    }
    @keyframes ring {
        from {
            opacity: 0.9;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(1.7);
        }
    }

    /* ---- The chapter under the reading line rises into a white card. */
    .page {
        border-radius: 16px;
        padding: 16px 18px 18px;
        background: transparent;
        transition:
            background-color var(--duration-slow) var(--ease-standard),
            box-shadow var(--duration-slow) var(--ease-standard),
            transform var(--duration-slow) var(--ease-standard);
    }
    .page.is-current {
        background: var(--color-surface-container);
        box-shadow: 0 6px 22px rgb(17 27 25 / 0.06);
        transform: translateY(-2px);
    }

    @media (prefers-reduced-motion: reduce) {
        .seal *,
        .stop,
        .stop::after,
        .page,
        .lit-rail {
            animation: none !important;
            transition: none;
        }
    }
</style>
