<script lang="ts">
    import { onMount } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { PRIVACY_CHAPTERS } from "@/config/demo/legal.demo";
    import { reducedMotion, rise, stagger } from "@/utils/motion";
    import DraftNote from "./components/draft-note.svelte";

    /*
     * Privacy as a stack of sheets. Each chapter is a tinted sheet that stays at the
     * top while the next slides over it; the covered one steps back a little. Purely
     * sticky positioning plus a rAF-throttled scale.
     */
    const TINTS = [
        "var(--color-primary-container)",
        "var(--color-secondary-container)",
        "var(--color-tertiary-container)",
        "color-mix(in srgb, var(--color-secondary-container) 60%, var(--color-surface-container))",
        "color-mix(in srgb, var(--color-primary-container) 60%, var(--color-surface-container))",
    ];

    let stack = $state<HTMLElement | null>(null);
    let depth = $state<number[]>([]);
    let ticking = false;

    function measure() {
        ticking = false;
        if (!stack || reducedMotion()) return;
        const boxes = [...stack.children].map((el) => el.getBoundingClientRect());
        depth = boxes.map((box, i) => {
            const next = boxes[i + 1];
            if (!next) return 0;
            return Math.min(Math.max((box.bottom - next.top) / box.height, 0), 1);
        });
    }
    function schedule() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(measure);
    }
    onMount(measure);
</script>

<svelte:window onscroll={schedule} onresize={schedule} />

<div class="px-gutter pt-8 pb-16">
    <header>
        <h1 class="text-display text-on-surface" in:rise>
            بياناتك،<br /><span class="text-primary">وكيف نتعامل معها</span>
        </h1>
        <div class="mt-5" in:rise={{ delay: stagger(2) }}><DraftNote /></div>
    </header>

    <ol class="mt-6" bind:this={stack}>
        {#each PRIVACY_CHAPTERS as chapter, i (chapter.title)}
            <li class="slot" style="--i:{i}">
                <article
                    class="sheet relative overflow-hidden rounded-[24px] px-6 pt-6 pb-8"
                    style="background:{TINTS[i % TINTS.length]}; transform: scale({1 - (depth[i] ?? 0) * 0.05})"
                >
                    <span class="mark" aria-hidden="true"><AppIcon name={chapter.icon} size={150} weight="thin" /></span
                    >
                    <span class="relative text-label text-on-surface-variant tabular-nums">
                        {i + 1} من {PRIVACY_CHAPTERS.length}
                    </span>
                    <h2 class="relative mt-2 text-title-1 text-on-surface">{chapter.title}</h2>
                    {#each chapter.paragraphs as paragraph, k (k)}
                        <p class="relative mt-3 text-[15px] leading-[26px] text-on-surface">{paragraph}</p>
                    {/each}
                </article>
            </li>
        {/each}
    </ol>
</div>

<style>
    .slot {
        position: sticky;
        top: calc(80px + var(--i) * 12px);
        padding-bottom: 20px;
    }
    .sheet {
        min-height: 268px;
        transform-origin: top center;
        box-shadow: 0 -6px 24px rgb(17 27 25 / 0.07);
    }
    .mark {
        position: absolute;
        left: -22px;
        bottom: -30px;
        color: var(--color-on-surface);
        opacity: 0.09;
    }
</style>
