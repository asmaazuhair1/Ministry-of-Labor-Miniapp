<script lang="ts">
    import { fly } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import { TERMS_CHAPTERS } from "@/config/demo/legal.demo";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";
    import DraftNote from "./components/draft-note.svelte";

    /*
     * Terms, one clause at a time: a giant numeral, the clause in large type, and a
     * quiet control at the thumb. Swipe or tap to turn; or read the whole text.
     */
    const total = TERMS_CHAPTERS.length;
    let index = $state(0);
    let direction = $state<1 | -1>(1);
    let full = $state(false);
    const chapter = $derived(TERMS_CHAPTERS[index]);

    function turn(step: 1 | -1) {
        const next = index + step;
        if (next < 0 || next >= total) return;
        haptic("light");
        direction = step;
        index = next;
    }

    // Right-to-left reading: the next page waits on the left, so dragging right turns forward.
    let startX: number | null = null;
    let startY = 0;
    function down(e: PointerEvent) {
        startX = e.clientX;
        startY = e.clientY;
    }
    function up(e: PointerEvent) {
        if (startX === null) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        startX = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx > 0 ? 1 : -1);
    }

    const enter = () => ({
        x: reducedMotion() ? 0 : -56 * direction,
        duration: reducedMotion() ? 0 : duration("hero"),
        easing: easing("decelerate"),
    });
</script>

{#if full}
    <div class="px-gutter pt-8 pb-10">
        <button
            type="button"
            onclick={() => (full = false)}
            class="pressable -mt-2 inline-flex min-h-11 items-center gap-2 text-label text-primary"
        >
            <AppIcon name="arrow-right" size={16} weight="bold" /> بند بند
        </button>
        <div class="mt-3"><DraftNote /></div>
        <ol class="mt-6 flex flex-col gap-7">
            {#each TERMS_CHAPTERS as c, i (c.title)}
                <li in:rise={{ delay: stagger(i) }}>
                    <h2 class="text-title-2 text-on-surface">
                        <span class="text-secondary tabular-nums">{i + 1}.</span>
                        {c.title}
                    </h2>
                    {#each c.paragraphs as paragraph, k (k)}
                        <p class="mt-2 text-[14px] leading-[24px] text-on-surface-variant">{paragraph}</p>
                    {/each}
                </li>
            {/each}
        </ol>
    </div>
{:else}
    <div class="stage relative -mb-8 flex flex-col overflow-hidden px-gutter pt-6">
        <div class="relative z-10 flex items-start gap-3">
            <div class="min-w-0 flex-1"><DraftNote /></div>
        </div>

        <!-- The clause -->
        <section
            class="relative flex flex-1 touch-pan-y flex-col justify-center py-8 select-none"
            aria-live="polite"
            role="group"
            aria-label="بنود الشروط"
            onpointerdown={down}
            onpointerup={up}
            onpointercancel={() => (startX = null)}
        >
            {#key index}
                <div in:fly={enter()}>
                    <span class="numeral" aria-hidden="true">{index + 1}</span>
                    <p class="sr-only">البند {index + 1} من {total}</p>
                    <h1 class="relative text-[30px] leading-[42px] font-bold text-on-surface">{chapter.title}</h1>
                    {#each chapter.paragraphs as paragraph, k (k)}
                        <p class="relative mt-4 max-w-[34ch] text-[17px] leading-[31px] text-on-surface-variant">
                            {paragraph}
                        </p>
                    {/each}
                </div>
            {/key}
        </section>

        <!-- Control -->
        <div class="relative z-10 pb-[max(24px,env(safe-area-inset-bottom))]">
            <div class="flex gap-1.5" aria-hidden="true">
                {#each TERMS_CHAPTERS as c, i (c.title)}
                    <span class="h-[3px] flex-1 overflow-hidden rounded-full bg-outline-variant">
                        <span class="bar block h-full bg-secondary" style="transform: scaleX({i <= index ? 1 : 0})"
                        ></span>
                    </span>
                {/each}
            </div>
            <div class="mt-4 flex items-center justify-between">
                <button
                    type="button"
                    onclick={() => turn(-1)}
                    disabled={index === 0}
                    aria-label="البند السابق"
                    class="pressable grid h-13 w-13 place-items-center rounded-full border border-outline text-on-surface transition-opacity disabled:opacity-30"
                >
                    <AppIcon name="arrow-right" size={20} />
                </button>
                <button
                    type="button"
                    onclick={() => (full = true)}
                    class="pressable min-h-11 px-3 text-label text-on-surface-variant">النص كاملاً</button
                >
                <button
                    type="button"
                    onclick={() => turn(1)}
                    disabled={index === total - 1}
                    aria-label="البند التالي"
                    class="pressable grid h-13 w-13 place-items-center rounded-full bg-primary text-on-primary transition-opacity disabled:opacity-30"
                >
                    <AppIcon name="arrow-left" size={20} />
                </button>
            </div>
        </div>
    </div>
{/if}

<style>
    .stage {
        min-height: calc(100dvh - 65px);
        background: radial-gradient(
            90% 60% at 0% 45%,
            color-mix(in srgb, var(--color-primary-container) 75%, transparent),
            transparent
        );
    }
    .numeral {
        position: absolute;
        left: -14px;
        top: 50%;
        font-size: 340px;
        line-height: 1;
        font-weight: 700;
        transform: translateY(-54%);
        color: var(--color-primary);
        opacity: 0.1;
        pointer-events: none;
    }
    .bar {
        transform-origin: right;
        transition: transform var(--duration-slow) var(--ease-decelerate);
    }
    @media (prefers-reduced-motion: reduce) {
        .bar {
            transition: none;
        }
    }
</style>
