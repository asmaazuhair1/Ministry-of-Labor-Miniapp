<script lang="ts">
    import type { Snippet } from "svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import OrnamentDivider from "@/components/editorial/ornament-divider.svelte";
    import { formatArabicDay, formatArabicMonth, formatArabicYear } from "@/utils/format.util";
    import { rise, stagger } from "@/utils/motion";

    /*
     * Article page shared by news and announcement details: five columns.
     * The photo hangs as five columns of slightly different lengths, like the pillars
     * of the building, each with a teal or gold hem showing under it. The date sits on
     * its top corner; the headline and one running text follow. Pale columns rise from
     * the bottom of the page to answer them.
     * Arrival: the columns unroll one after another from the reading side, the coloured
     * hem first and the photo after it; the picture itself stays still while it is
     * uncovered. Then the date lands and the headline rises word by word.
     * At rest the column ends breathe, each at its own pace. Transforms only.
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

    // The summary runs straight into the body, as one text.
    const paragraphs = $derived(
        [lead, body]
            .map((s) => s?.trim())
            .filter(Boolean)
            .join(" ")
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean),
    );
    const words = $derived(title.split(/\s+/).filter(Boolean));

    /** Marks a node once it is reached, so its CSS transition plays. */
    function reveal(node: HTMLElement) {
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

    /*
     * Left to right. `length` is where the column ends (px); `pace` its breathing time (s).
     * The photo keeps still because each picture moves against its column.
     */
    const COLUMNS = [
        { length: 326, pace: 7, hem: "var(--color-primary)" },
        { length: 302, pace: 6, hem: "var(--color-secondary)" },
        { length: 318, pace: 8, hem: "var(--color-primary-container)" },
        { length: 296, pace: 6.5, hem: "var(--color-secondary)" },
        { length: 312, pace: 7.5, hem: "var(--color-primary)" },
    ];

    // Reading progress.
    let progress = $state(0);
    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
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

<article class="relative -mb-8 flex min-h-[calc(100dvh-4rem)] flex-col">
    <!-- The photo, in five columns -->
    <div class="columns" style="view-transition-name: {kind}-photo-{id}" aria-hidden="true">
        {#each COLUMNS as column, i (i)}
            <span
                class="column hem"
                style="--i:{i}; --order:{4 - i}; --length:{column.length +
                    8}px; --pace:{column.pace}s; background:{column.hem}"
            ></span>
            <span class="column" style="--i:{i}; --order:{4 - i}; --length:{column.length}px; --pace:{column.pace}s">
                <span class="picture bg-primary-container">
                    {#if image}
                        <img src={image} alt="" draggable="false" class="h-full w-full object-cover" />
                    {:else}
                        <LatticePattern tile={36} class="absolute inset-0 h-full w-full text-primary/10" />
                        <span class="absolute inset-0 grid place-items-center">
                            <IconFrame {icon} size="xl" class="bg-surface-container" />
                        </span>
                    {/if}
                </span>
            </span>
        {/each}
    </div>

    <!-- Date, on a white plate over the photo's top corner -->
    <time
        datetime={date}
        class="date absolute top-4 start-gutter flex items-center gap-2.5 rounded-card bg-surface-container px-3 py-1.5"
        style="view-transition-name: {kind}-date-{id}"
    >
        <span class="text-[22px] leading-[28px] font-bold text-primary tabular-nums">{formatArabicDay(date)}</span>
        <span class="line" aria-hidden="true"></span>
        <span class="grid text-[12px] leading-[16px]">
            <span class="font-bold text-on-surface">{formatArabicMonth(date)}</span>
            <span class="text-on-surface-variant tabular-nums">{formatArabicYear(date)}</span>
        </span>
    </time>

    <div class="relative px-gutter pt-3 pb-10">
        <h1
            class="text-[16px] leading-[26px] font-bold text-pretty text-on-surface"
            style="view-transition-name: {kind}-title-{id}"
        >
            {#each words as word, i (i)}<span class="word" style:--i={Math.min(i, 12)}>{word}</span>{" "}{/each}
        </h1>

        <OrnamentDivider delay={150} class="mt-3 mb-2" />

        {#each paragraphs as paragraph, i (i)}
            <p
                use:reveal
                class="para {i ? 'mt-4' : ''} text-[14px] leading-[26px] text-pretty text-on-surface"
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
    </div>

    <!-- The answer from the ground -->
    <div class="ground mt-auto" aria-hidden="true">
        {#each COLUMNS as column, i (i)}
            <span style="--order:{4 - i}; --pace:{column.pace}s; --rise:{(column.length - 280) * 1.7}px"></span>
        {/each}
    </div>
</article>

<style>
    /* ---------- The columns ---------- */
    .columns {
        container-type: inline-size;
        position: relative;
        height: 346px;
        overflow: hidden;
    }
    .column {
        position: absolute;
        top: -20px;
        left: calc(var(--i) * (100cqw + 3px) / 5);
        width: calc((100cqw + 3px) / 5 - 3px);
        height: calc(var(--length) + 20px);
        overflow: hidden;
        border-radius: 0 0 12px 12px;
        animation:
            unroll 1200ms var(--ease-decelerate) calc(260ms + var(--order) * 110ms) backwards,
            breathe var(--pace) ease-in-out calc(1460ms + var(--order) * 110ms) infinite alternate;
    }
    .hem {
        animation-delay: calc(60ms + var(--order) * 110ms), calc(1260ms + var(--order) * 110ms);
    }
    /* Moves exactly against its column, so the picture never shifts. */
    .picture {
        position: absolute;
        top: 20px;
        left: calc(var(--i) * (100cqw + 3px) / -5);
        width: 100cqw;
        height: 330px;
        animation:
            hold 1200ms var(--ease-decelerate) calc(260ms + var(--order) * 110ms) backwards,
            counter var(--pace) ease-in-out calc(1460ms + var(--order) * 110ms) infinite alternate;
    }

    .ground {
        display: flex;
        gap: 3px;
        align-items: flex-end;
        height: 84px;
        overflow: hidden;
        direction: ltr;
    }
    .ground span {
        flex: 1;
        height: calc(var(--rise) + 10px);
        margin-bottom: -10px;
        border-radius: 12px 12px 0 0;
        background: color-mix(in srgb, var(--color-primary-container) 55%, transparent);
        animation:
            climb 1100ms var(--ease-decelerate) calc(900ms + var(--order) * 110ms) backwards,
            breathe var(--pace) ease-in-out calc(2000ms + var(--order) * 110ms) infinite alternate;
    }
    .ground span:nth-child(even) {
        background: color-mix(in srgb, var(--color-secondary-container) 70%, transparent);
    }

    /* ---------- The date ---------- */
    .date {
        box-shadow: 0 6px 18px rgb(17 27 25 / 0.14);
        animation: settle 800ms var(--ease-spring) 200ms both;
    }
    .line {
        width: 1.5px;
        height: 26px;
        border-radius: 1px;
        background: var(--color-secondary);
        animation: grow 700ms var(--ease-standard) 450ms both;
    }

    /* ---------- The text: readable at once, while the photo is still unrolling ---------- */
    .word {
        display: inline-block;
        animation: surface var(--duration-slow) var(--ease-decelerate) calc(var(--i) * 20ms) both;
    }
    .para {
        opacity: 0;
        transform: translateY(12px);
        transition:
            opacity var(--duration-slow) var(--ease-decelerate),
            transform var(--duration-slow) var(--ease-decelerate);
        transition-delay: calc(100ms + min(var(--i), 3) * var(--duration-stagger));
    }
    .para:global([data-seen]) {
        opacity: 1;
        transform: none;
    }

    @keyframes unroll {
        from {
            transform: translateY(-101%);
        }
    }
    @keyframes hold {
        from {
            transform: translateY(calc((var(--length) + 20px) * 1.01));
        }
    }
    @keyframes breathe {
        to {
            transform: translateY(-9px);
        }
    }
    @keyframes counter {
        to {
            transform: translateY(9px);
        }
    }
    @keyframes climb {
        from {
            transform: translateY(100%);
        }
    }
    @keyframes surface {
        from {
            opacity: 0;
            transform: translateY(12px);
        }
    }
    @keyframes settle {
        from {
            opacity: 0;
            transform: translateY(-12px);
        }
    }

    @keyframes grow {
        from {
            transform: scaleY(0);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .column,
        .picture,
        .ground span,
        .date,
        .line,
        .word {
            animation: none;
        }
        .para {
            transition: none;
        }
    }
</style>
