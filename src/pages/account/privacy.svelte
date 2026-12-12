<script lang="ts">
    import { onMount } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { PRIVACY_CHAPTERS } from "@/config/demo/legal.demo";
    import { formatArabicNumber } from "@/utils/format.util";
    import { reducedMotion, rise, stagger } from "@/utils/motion";

    /*
     * "Your data's thread". One thread runs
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

<div class="px-gutter pt-5 pb-12">
    <PageBanner title="سياسة" accent="الخصوصية" description="حماية بياناتك" />

    <!-- The thread -->
    <ol class="relative mt-6" bind:this={list} style="--fill:{fill}">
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
        .stop,
        .stop::after,
        .page,
        .lit-rail {
            animation: none !important;
            transition: none;
        }
    }
</style>
