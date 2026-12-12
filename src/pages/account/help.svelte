<script lang="ts">
    import { slide } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { DEMO_FAQS } from "@/config/demo/content.demo";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * "Ask us": the questions sit as soft speech pills on the reading side. Tapping one
     * fills it in, turns its plus into a close mark, and the answer unfolds beneath it
     * in a reply bubble from support. One answer is open at a time.
     */
    const FIRST = 5;
    let showAll = $state(false);
    let openId = $state<string | null>(null);
    const shown = $derived(showAll ? DEMO_FAQS : DEMO_FAQS.slice(0, FIRST));

    function toggle(id: string) {
        haptic("light");
        openId = openId === id ? null : id;
    }

    const unfold = () => ({
        duration: reducedMotion() ? 0 : duration("slow"),
        easing: easing("decelerate"),
    });
</script>

<div class="px-gutter pt-5 pb-10">
    <PageBanner title="مركز" accent="المساعدة" description="إجابات سريعة" />

    <header class="mt-5 flex items-center justify-between gap-3" in:rise>
        <h1 class="text-title-1 text-on-surface">اسألنا</h1>
        {#if !showAll && DEMO_FAQS.length > FIRST}
            <button
                type="button"
                onclick={() => (showAll = true)}
                class="pressable inline-flex min-h-11 items-center gap-2 text-label text-primary"
            >
                كل الأسئلة <AppIcon name="arrow-left" size={18} />
            </button>
        {/if}
    </header>

    <ul class="mt-5 flex flex-col gap-3" aria-label="أسئلة شائعة">
        {#each shown as faq, i (faq.id)}
            {@const open = openId === faq.id}
            <li class="flex flex-col items-start" in:rise|global={{ delay: stagger(i + 1) }}>
                <button
                    type="button"
                    onclick={() => toggle(faq.id)}
                    aria-expanded={open}
                    aria-controls="answer-{faq.id}"
                    class="question pressable flex min-h-[52px] max-w-full items-center gap-4 px-5 py-3 text-start text-[15px] leading-[24px] {open
                        ? 'is-open'
                        : ''}"
                >
                    <span class="min-w-0">{faq.question}</span>
                    <span class="mark shrink-0" aria-hidden="true">
                        <AppIcon name="plus" size={20} />
                    </span>
                </button>

                {#if open}
                    <div
                        id="answer-{faq.id}"
                        class="mt-2.5 flex w-full items-end gap-2.5 ps-6"
                        transition:slide={unfold()}
                    >
                        <p class="answer min-w-0 flex-1 px-5 py-4 text-[14px] leading-[28px] text-on-surface-variant">
                            {faq.answer}
                        </p>
                        <span
                            class="avatar grid h-10 w-10 shrink-0 place-items-center rounded-full text-on-primary"
                            aria-hidden="true"
                        >
                            <AppIcon name="headset" size={20} />
                        </span>
                    </div>
                {/if}
            </li>
        {/each}
    </ul>
</div>

<style>
    .question {
        border-radius: 24px;
        border-start-start-radius: 10px;
        background: var(--color-primary-container);
        color: var(--color-on-surface);
        font-weight: 700;
        transition:
            background-color var(--duration-base) var(--ease-standard),
            color var(--duration-base) var(--ease-standard);
    }
    .question.is-open {
        background: var(--color-primary);
        color: var(--color-on-primary);
    }
    .mark {
        display: grid;
        transition: transform var(--duration-base) var(--ease-standard);
    }
    .is-open .mark {
        transform: rotate(45deg);
    }
    .answer {
        border: 1px solid var(--color-outline-variant);
        border-radius: 24px;
        background: var(--color-surface-container);
    }
    .avatar {
        background: color-mix(in srgb, var(--color-primary) 72%, black);
    }
    @media (prefers-reduced-motion: reduce) {
        .question,
        .mark {
            transition: none;
        }
    }
</style>
