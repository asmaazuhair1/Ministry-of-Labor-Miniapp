<script lang="ts">
    import { slide } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { PRIVACY_CHAPTERS, PRIVACY_UPDATED } from "@/config/demo/legal.demo";
    import { formatArabicDate } from "@/utils/format.util";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * The policy as a numbered index. Each chapter is one calm card: a large
     * light numeral, its title and a one-line preview. Opening a card tints it,
     * turns the plus into a close, lights the numeral in gold and unfolds the
     * full text beside a gold reading line that draws itself down.
     */
    let openIndex = $state<number | null>(0);

    function toggle(i: number) {
        haptic("light");
        openIndex = openIndex === i ? null : i;
    }

    const unfold = () => ({ duration: reducedMotion() ? 0 : duration("slow"), easing: easing("decelerate") });
</script>

<div class="px-gutter pt-5 pb-10">
    <PageBanner title="سياسة" accent="الخصوصية" description="حماية بياناتك" />

    <ul class="mt-5 flex flex-col gap-3">
        {#each PRIVACY_CHAPTERS as chapter, i (chapter.title)}
            {@const open = openIndex === i}
            <li class="card {open ? 'is-open' : ''}" in:rise={{ delay: reducedMotion() ? 0 : stagger(i + 2) }}>
                <button
                    type="button"
                    onclick={() => toggle(i)}
                    aria-expanded={open}
                    class="flex w-full items-center gap-4 px-4 py-4 text-start"
                >
                    <span class="numeral" aria-hidden="true">{i + 1}</span>
                    <span class="min-w-0 flex-1">
                        <span class="block text-[16px] leading-[26px] font-bold text-on-surface">{chapter.title}</span>
                        {#if !open}
                            <span class="mt-0.5 block truncate text-[13px] leading-[22px] text-on-surface-variant">
                                {chapter.paragraphs.join(" ")}
                            </span>
                        {/if}
                    </span>
                    <span class="sign" aria-hidden="true">
                        <AppIcon name="plus" size={20} weight="bold" />
                    </span>
                </button>

                {#if open}
                    <div class="flex gap-4 px-4 pb-5" transition:slide={unfold()}>
                        <span class="reading" aria-hidden="true"></span>
                        <div class="min-w-0 flex-1">
                            {#each chapter.paragraphs as paragraph, k (k)}
                                <p class="text-[15px] leading-[30px] text-on-surface {k ? 'mt-2' : ''}">
                                    {paragraph}
                                </p>
                            {/each}
                        </div>
                    </div>
                {/if}
            </li>
        {/each}
    </ul>

    <p
        class="mt-6 text-center text-caption text-on-surface-muted"
        in:rise={{ delay: stagger(PRIVACY_CHAPTERS.length + 2) }}
    >
        آخر تحديث: {formatArabicDate(PRIVACY_UPDATED)}
    </p>
</div>

<style>
    .card {
        overflow: hidden;
        border-radius: 20px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition:
            background-color var(--duration-slow) var(--ease-standard),
            border-color var(--duration-slow) var(--ease-standard);
    }
    .card.is-open {
        border-color: color-mix(in srgb, var(--color-primary) 30%, var(--color-outline-variant));
        background: color-mix(in srgb, var(--color-primary-container) 35%, var(--color-surface-container));
    }

    /* Large light numeral; it warms to gold when its chapter is open. */
    .numeral {
        width: 28px;
        flex-shrink: 0;
        text-align: center;
        font-size: 34px;
        font-weight: 300;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        color: color-mix(in srgb, var(--color-primary) 45%, var(--color-surface-container));
        transition: color var(--duration-slow) var(--ease-standard);
    }
    .is-open .numeral {
        color: var(--color-secondary);
    }

    /* Plus → close: the disc fills and the plus turns a quarter and a half. */
    .sign {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--color-primary-container);
        color: var(--color-primary);
        transition:
            background-color var(--duration-base) var(--ease-standard),
            color var(--duration-base) var(--ease-standard),
            transform var(--duration-slow) var(--ease-spring);
    }
    .is-open .sign {
        background: var(--color-primary);
        color: var(--color-on-primary);
        transform: rotate(135deg);
    }

    /* Gold reading line beside the text; draws down, fading at its foot. */
    .reading {
        width: 2px;
        flex-shrink: 0;
        margin-inline: 13px;
        border-radius: 2px;
        background: linear-gradient(to bottom, var(--color-secondary), transparent);
        transform-origin: top;
        animation: draw 700ms var(--ease-decelerate) 120ms both;
    }
    @keyframes draw {
        from {
            transform: scaleY(0);
        }
        to {
            transform: none;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .card,
        .numeral,
        .sign {
            transition: none;
        }
        .reading {
            animation: none;
        }
    }
</style>
