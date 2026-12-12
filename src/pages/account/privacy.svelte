<script lang="ts">
    import { onMount } from "svelte";
    import { PRIVACY_CHAPTERS } from "@/config/demo/legal.demo";
    import { formatArabicNumber } from "@/utils/format.util";
    import { reducedMotion, rise, stagger } from "@/utils/motion";

    /*
     * Privacy as a stack of sheets. Each chapter is a white sheet that stays at the
     * top while the next slides over it; the covered one steps back a little. Purely
     * sticky positioning plus a rAF-throttled scale.
     */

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
    </header>

    <ol class="mt-6" bind:this={stack}>
        {#each PRIVACY_CHAPTERS as chapter, i (chapter.title)}
            <li class="slot" style="--i:{i}">
                <article
                    class="sheet relative overflow-hidden rounded-[16px] bg-surface-container px-6 pt-6 pb-7"
                    style="transform: scale({1 - (depth[i] ?? 0) * 0.012})"
                >
                    <span class="relative flex gap-1 text-label text-primary tabular-nums">
                        <span>{formatArabicNumber(i + 1)}</span><span aria-hidden="true">/</span><span
                            >{formatArabicNumber(PRIVACY_CHAPTERS.length)}</span
                        >
                    </span>
                    <h2 class="relative mt-3 text-[16px] leading-[24px] font-bold text-on-surface">{chapter.title}</h2>
                    {#each chapter.paragraphs as paragraph, k (k)}
                        <p class="relative mt-3 text-[14px] leading-[28px] text-on-surface-variant">{paragraph}</p>
                    {/each}
                </article>
            </li>
        {/each}
    </ol>
</div>

<style>
    .slot {
        position: sticky;
        top: calc(80px + var(--i) * 9px);
        padding-bottom: 20px;
    }
    .sheet {
        transform-origin: top center;
        box-shadow:
            0 -4px 18px rgb(17 27 25 / 0.05),
            0 2px 10px rgb(17 27 25 / 0.04);
    }
</style>
