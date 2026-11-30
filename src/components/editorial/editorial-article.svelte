<script lang="ts">
    import type { Snippet } from "svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import { formatArabicDay, formatArabicMonth, formatArabicYear } from "@/utils/format.util";
    import { pop, reducedMotion, rise, stagger } from "@/utils/motion";

    /*
     * Article page shared by news and announcement details: full-bleed photo with
     * gentle parallax and a smoked-glass date on its top corner, a rounded sheet
     * lifting over it, the headline, then the text along a thin gold rule with a
     * drop cap. Scroll-linked effects are transform-only and rAF-throttled; parallax
     * is off under reduced motion.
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

    const { id, kind, title, date, lead, body, image, icon, children }: Props = $props();

    // The summary opens the text; the body follows.
    const paragraphs = $derived([lead ?? "", ...(body ?? "").split(/\n+/)].map((s) => s.trim()).filter(Boolean));

    /*
     * Drop cap. A letter that never joins the next one (ا د ذ ر ز و…) stands alone;
     * any other first letter would break its word, so the whole word is set large.
     */
    const opening = $derived.by(() => {
        const text = paragraphs[0] ?? "";
        if (!text) return null;
        if ("اأإآٱدذرزوؤء".includes(text[0])) return { cap: text[0], glued: true, rest: text.slice(1) };
        const word = text.split(/\s/)[0];
        return { cap: word, glued: false, rest: text.slice(word.length) };
    });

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
    <!-- Hero -->
    <div class="relative h-72 overflow-hidden bg-primary-container">
        {#if image}
            <img
                src={image}
                alt=""
                draggable="false"
                class="absolute inset-0 w-full h-full object-cover will-change-transform"
                style="transform: translateY({parallax}px) scale(1.12); view-transition-name: {kind}-photo-{id}"
            />
        {:else}
            <LatticePattern tile={36} class="absolute inset-0 w-full h-full text-primary/10" />
            <span class="absolute inset-0 grid place-items-center pb-10">
                <IconFrame {icon} size="xl" class="bg-surface-container" />
            </span>
        {/if}

        <span class="shade absolute inset-x-0 top-0 h-28" aria-hidden="true"></span>

        <!-- Date -->
        <span
            class="date absolute top-4 start-gutter flex items-center gap-3 px-3.5 py-2.5 text-white"
            style="view-transition-name: {kind}-date-{id}"
            in:pop={{ delay: reducedMotion() ? 0 : 220 }}
        >
            <span class="text-[26px] font-bold leading-none tabular-nums">{formatArabicDay(date)}</span>
            <span class="h-7 w-[1.5px] rounded-full bg-secondary" aria-hidden="true"></span>
            <span class="grid text-center">
                <span class="text-label leading-4">{formatArabicMonth(date)}</span>
                <span class="text-caption leading-4 text-white/80 tabular-nums">{formatArabicYear(date)}</span>
            </span>
        </span>
    </div>

    <!-- Sheet lifting over the photo -->
    <div class="relative -mt-8 rounded-t-[26px] bg-surface px-gutter pt-6 pb-10">
        <h1 class="text-title-1 leading-[1.4] text-on-surface" style="view-transition-name: {kind}-title-{id}">
            {title}
        </h1>
        <span class="divide mt-2 block h-1.5" aria-hidden="true"></span>

        {#if opening}
            <div class="relative mt-3 ps-[18px]" in:rise={{ delay: stagger(2) }}>
                <span class="rule" aria-hidden="true"></span>

                <p class="text-[15px] leading-[28px] text-on-surface-variant">
                    <span class="sr-only">{paragraphs[0]}</span>
                    <span aria-hidden="true"
                        ><span class="cap {opening.glued ? 'letter' : 'word'}">{opening.cap}</span>{opening.rest}</span
                    >
                </p>
                {#each paragraphs.slice(1) as paragraph, i (i)}
                    <p class="mt-4 clear-both text-[14px] leading-[23px] text-on-surface-variant">{paragraph}</p>
                {/each}
            </div>
        {/if}

        {#if children}
            <div class="mt-8 flex flex-col gap-section" in:rise={{ delay: stagger(4) }}>
                {@render children()}
            </div>
        {/if}
    </div>
</article>

<style>
    .shade {
        background: linear-gradient(to bottom, rgb(17 27 25 / 0.5), transparent);
    }
    .date {
        border: 1px solid rgb(255 255 255 / 0.16);
        border-radius: 20px 14px 14px 20px;
        background: rgb(17 27 25 / 0.58);
        backdrop-filter: blur(10px);
    }
    /* A soft shadow instead of a drawn line under the headline. */
    .divide {
        background: radial-gradient(50% 100% at 50% 0%, rgb(17 27 25 / 0.07), transparent);
    }
    .rule {
        position: absolute;
        inset-block: 4px;
        right: 0;
        width: 2px;
        border-radius: 1px;
        background: color-mix(in srgb, var(--color-secondary) 45%, var(--color-surface));
        transform-origin: top;
        animation: grow 900ms var(--ease-decelerate) 250ms both;
    }
    .cap {
        color: var(--color-secondary);
        font-weight: 700;
    }
    .cap.letter {
        float: right;
        margin-left: 10px;
        font-size: 44px;
        line-height: 52px;
    }
    .cap.word {
        font-size: 24px;
    }
    @keyframes grow {
        from {
            transform: scaleY(0);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .rule {
            animation: none;
        }
    }
</style>
