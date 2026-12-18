<script lang="ts">
    import { slide } from "svelte/transition";
    import { cubicOut } from "svelte/easing";
    import AppIcon from "@/components/app-icon.svelte";
    import NumberNode from "@/components/ui/number-node.svelte";
    import PageHero from "@/components/ui/page-hero.svelte";
    import { PRIVACY_SECTIONS } from "@/config/demo/legal.demo";
    import { reducedMotion } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * Privacy policy as a reading path: each chapter in its own card, its number in a
     * framed node beside the title. Opening a chapter fills its node teal and sets a
     * gold arc orbiting the frame while the text unfolds; chapters already read keep
     * a gold frame and a small check. One chapter is open at a time.
     */
    let open = $state<number | null>(null);
    let read = $state<Set<number>>(new Set());

    function toggle(i: number) {
        haptic("light");
        open = open === i ? null : i;
        if (!read.has(i)) read = new Set([...read, i]);
    }

    function preview(i: number): string {
        const s = PRIVACY_SECTIONS[i];
        if (s.paragraphs?.[0]) return s.paragraphs[0];
        // bullets: drop "label: " prefixes and end stops, then join
        return (s.bullets ?? []).map((b) => b.replace(/^[^:]*:\s/, "").replace(/[.،]\s*$/, "")).join("، ");
    }

    const unfold = () => ({ duration: reducedMotion() ? 0 : 380, easing: cubicOut });
</script>

<PageHero overline="حماية بياناتك" title="سياسة الخصوصية" icon="lock-simple" />

<div class="page">
    <ol class="path">
        {#each PRIVACY_SECTIONS as s, i (s.title)}
            {@const on = open === i}
            <li class="step" class:on class:seen={read.has(i)} style:--i={i}>
                <button
                    type="button"
                    class="head"
                    onclick={() => toggle(i)}
                    aria-expanded={on}
                    aria-controls={`pv-${i}`}
                >
                    <NumberNode value={i + 1} index={i} open={on} seen={read.has(i)} />
                    <span class="titles">
                        <span class="title">{s.title}</span>
                        {#if !on}<span class="peek">{preview(i)}</span>{/if}
                    </span>
                    <span class="caret" aria-hidden="true"><AppIcon name="caret-down" size={16} weight="bold" /></span>
                </button>

                {#if on}
                    <div class="body" id={`pv-${i}`} transition:slide={unfold()}>
                        {#each s.paragraphs ?? [] as p, j (j)}<p class="text">{p}</p>{/each}
                        {#if s.bullets}
                            <ul>
                                {#each s.bullets as b, j (j)}
                                    {@const at = b.indexOf(": ")}
                                    <li class="text" style:--j={j}>
                                        {#if at > 0}<b>{b.slice(0, at)}</b>{b.slice(at + 2)}{:else}{b}{/if}
                                    </li>
                                {/each}
                            </ul>
                        {/if}
                    </div>
                {/if}
            </li>
        {/each}
    </ol>
</div>

<style>
    .page {
        padding: 14px 16px calc(36px + env(safe-area-inset-bottom, 0px));
    }

    /* ── Chapters: each in its own card ── */
    .path {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    .step {
        position: relative;
        overflow: hidden;
        border-radius: var(--radius-card);
        background: var(--color-surface-container);
        border: 1px solid color-mix(in srgb, var(--color-primary) 14%, transparent);
        transition:
            background-color 0.35s ease-out,
            border-color 0.35s ease-out;
        animation: rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) calc(80ms + var(--i) * 55ms) backwards;
    }
    /* open card stays white; only its edge firms up a little */
    .step.on {
        border-color: color-mix(in srgb, var(--color-primary) 22%, transparent);
    }

    .head {
        position: relative;
        display: flex;
        align-items: center;
        gap: 20px;
        width: 100%;
        min-height: 68px;
        padding: 10px 14px;
        padding-inline-start: 22px;
        text-align: start;
        -webkit-tap-highlight-color: transparent;
    }
    .head:focus:not(:focus-visible) {
        outline: none;
    }

    .titles {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
    }
    .title {
        font-size: 0.9375rem;
        font-weight: 800;
        line-height: 1.6;
        color: var(--color-on-surface);
    }
    .peek {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 0.75rem;
        color: var(--color-on-surface-variant);
    }

    .caret {
        flex-shrink: 0;
        display: flex;
        color: color-mix(in srgb, var(--color-primary) 55%, var(--color-on-surface-variant));
        transition:
            transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
            color 0.3s;
    }
    .step.on .caret {
        transform: rotate(180deg);
        color: var(--color-primary);
    }

    /* open text aligned with the title */
    .body {
        padding: 0 18px 18px;
        padding-inline-start: 78px;
    }
    .text {
        font-size: 0.9375rem;
        line-height: 2;
        color: var(--color-on-surface-variant);
    }
    ul {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    li.text {
        animation: in 0.45s cubic-bezier(0.22, 1, 0.36, 1) calc(120ms + var(--j) * 60ms) backwards;
    }
    li b {
        display: block;
        font-size: 0.875rem;
        font-weight: 700;
        line-height: 1.8;
        color: var(--color-on-surface);
    }

    @keyframes rise {
        from {
            transform: translateY(12px);
            opacity: 0;
        }
    }
    @keyframes in {
        from {
            transform: translateY(6px);
            opacity: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .step,
        li.text {
            animation: none;
        }
        .step,
        .caret {
            transition: none;
        }
    }
</style>
