<script lang="ts">
    import { onMount } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { rise, stagger } from "@/utils/motion";
    import type { LegalChapter } from "@/config/demo/legal.demo";

    /*
     * Reading path — a document as numbered chapters on one thread. The thread fills
     * with gold as you read and each number lights when you reach it, ending in a
     * small seal. Scroll work is rAF-throttled and transform-only.
     */
    interface Props {
        chapters: LegalChapter[];
    }
    const { chapters }: Props = $props();

    let root = $state<HTMLElement | null>(null);
    let progress = $state(0);
    let reached = $state(0);
    let ticking = false;

    function measure() {
        ticking = false;
        if (!root) return;
        const line = window.innerHeight * 0.62;
        const box = root.getBoundingClientRect();
        const doc = document.documentElement;
        const atEnd = window.innerHeight + window.scrollY >= doc.scrollHeight - 4;
        progress = atEnd ? 1 : Math.min(Math.max((line - box.top) / box.height, 0), 1);
        reached = atEnd
            ? chapters.length
            : [...root.querySelectorAll("[data-chapter]")].filter((el) => el.getBoundingClientRect().top <= line)
                  .length;
    }
    function schedule() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(measure);
    }
    onMount(measure);
</script>

<svelte:window onscroll={schedule} onresize={schedule} />

<div class="relative" bind:this={root}>
    <span class="track" aria-hidden="true"></span>
    <span class="fill" style="transform: scaleY({progress})" aria-hidden="true"></span>

    <ol class="flex flex-col gap-8">
        {#each chapters as chapter, i (chapter.title)}
            <li class="relative ps-14" data-chapter in:rise={{ delay: stagger(i + 2) }}>
                <span class="number" class:is-lit={i < reached} aria-hidden="true">{i + 1}</span>
                <h2 class="pt-1.5 text-title-2 text-on-surface">{chapter.title}</h2>
                {#each chapter.paragraphs as paragraph, k (k)}
                    <p class="mt-2 text-[14px] leading-[24px] text-on-surface-variant">{paragraph}</p>
                {/each}
            </li>
        {/each}
    </ol>

    <span class="seal" class:is-lit={reached >= chapters.length} aria-hidden="true">
        <AppIcon name="check" size={16} weight="bold" />
    </span>
</div>

<style>
    .track,
    .fill {
        position: absolute;
        right: 18px;
        top: 18px;
        bottom: 18px;
        width: 2px;
        border-radius: 1px;
    }
    .track {
        background: var(--color-outline-variant);
    }
    .fill {
        background: linear-gradient(to bottom, var(--color-primary), var(--color-secondary));
        transform-origin: top;
    }
    .number,
    .seal {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        box-shadow: 0 0 0 5px var(--color-surface);
        background: var(--color-surface-container);
        color: var(--color-on-surface-muted);
        transition:
            background-color var(--duration-slow) var(--ease-standard),
            color var(--duration-slow) var(--ease-standard);
    }
    .number {
        position: absolute;
        right: 0;
        top: 0;
        font-size: 15px;
        font-weight: 700;
        border: 1.5px solid var(--color-outline-variant);
    }
    .number.is-lit {
        border-color: transparent;
        background: var(--color-primary);
        color: var(--color-on-primary);
    }
    .seal {
        position: relative;
        margin-top: 32px;
        border: 1.5px solid var(--color-outline-variant);
    }
    .seal.is-lit {
        border-color: transparent;
        background: var(--color-secondary);
        color: var(--color-on-secondary);
    }
    @media (prefers-reduced-motion: reduce) {
        .number,
        .seal {
            transition: none;
        }
    }
</style>
