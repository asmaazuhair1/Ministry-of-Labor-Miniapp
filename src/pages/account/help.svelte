<script lang="ts">
    import { slide } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { formatArabicNumber } from "@/utils/format.util";
    import { DEMO_FAQS } from "@/config/demo/content.demo";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * "Ask us": the questions sit as soft speech pills on the reading side. Tapping one
     * fills it in, turns its plus into a close mark, and the answer unfolds beneath it
     * in a reply bubble from support. One answer is open at a time.
     */
    const FIRST = 5;
    const shown = DEMO_FAQS.slice(0, FIRST);
    let openId = $state<string | null>(null);

    /*
     * "All questions" is an index: one sheet of numbered rows. A row unfolds its
     * answer beside a gold thread.
     */
    let mode = $state<"ask" | "all">("ask");
    let indexOpen = $state<string | null>(null);

    function switchTo(next: "ask" | "all") {
        haptic("light");
        mode = next;
        openId = null;
        indexOpen = null;
        window.scrollTo({ top: 0, behavior: "auto" });
    }
    function toggleIndex(id: string) {
        haptic("light");
        indexOpen = indexOpen === id ? null : id;
    }

    function toggle(id: string) {
        haptic("light");
        openId = openId === id ? null : id;
    }

    const unfold = () => ({
        duration: reducedMotion() ? 0 : duration("slow"),
        easing: easing("decelerate"),
    });
</script>

<div class="px-gutter pt-5 {mode === 'all' ? 'pb-32' : 'pb-10'}">
    <PageBanner title="مركز" accent="المساعدة" description="إجابات سريعة" />

    {#if mode === "ask"}
        <header class="mt-5 flex items-center justify-between gap-3" in:rise>
            <h1 class="text-title-1 text-on-surface">اسألنا</h1>
            {#if DEMO_FAQS.length > FIRST}
                <button
                    type="button"
                    onclick={() => switchTo("all")}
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
                            <p
                                class="answer min-w-0 flex-1 px-5 py-4 text-[14px] leading-[28px] text-on-surface-variant"
                            >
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
    {:else}
        <!-- All questions: an index -->
        <header class="mt-5 flex items-end justify-between gap-3" in:rise>
            <h1 class="text-title-1 text-on-surface">كل الأسئلة</h1>
            <span class="pb-1 text-caption text-on-surface-muted tabular-nums">
                {formatArabicNumber(DEMO_FAQS.length)} أسئلة
            </span>
        </header>

        <ol class="sheet mt-4" aria-label="كل الأسئلة" in:rise={{ delay: stagger(2) }}>
            {#each DEMO_FAQS as faq, i (faq.id)}
                {@const open = indexOpen === faq.id}
                <li class="row">
                    <button
                        type="button"
                        onclick={() => toggleIndex(faq.id)}
                        aria-expanded={open}
                        aria-controls="index-{faq.id}"
                        class="flex min-h-[60px] w-full items-center gap-3.5 px-5 py-3.5 text-start"
                        in:rise|global={{ delay: reducedMotion() ? 0 : stagger(i + 3) }}
                    >
                        <span class="num shrink-0" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                        <span class="min-w-0 flex-1 text-[15px] leading-[24px] font-bold text-on-surface">
                            {faq.question}
                        </span>
                        <span class="caret shrink-0 {open ? 'is-open' : ''}" aria-hidden="true">
                            <AppIcon name="caret-down" size={18} />
                        </span>
                    </button>
                    {#if open}
                        <div id="index-{faq.id}" class="px-5 pb-5" transition:slide={unfold()}>
                            <p class="reply text-[14px] leading-[27px] text-on-surface-variant">
                                {faq.answer}
                            </p>
                        </div>
                    {/if}
                </li>
            {/each}
        </ol>

        <button
            type="button"
            onclick={() => switchTo("ask")}
            class="back pressable fixed inset-x-0 z-30 mx-auto flex h-13 w-max items-center gap-2.5 rounded-full px-6 text-label text-on-primary"
            in:rise={{ delay: stagger(3) }}
        >
            <AppIcon name="chat" size={20} class="text-secondary" /> اسألنا
        </button>
    {/if}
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
    /* ---- Index */
    .sheet {
        overflow: hidden;
        border-radius: 24px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        box-shadow: 0 4px 18px rgb(17 27 25 / 0.04);
    }
    .row + .row {
        border-top: 1px solid var(--color-outline-variant);
    }
    .num {
        min-width: 24px;
        color: var(--color-secondary);
        font-size: 13px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }
    .caret {
        display: grid;
        color: var(--color-on-surface-muted);
        transition:
            transform var(--duration-base) var(--ease-standard),
            color var(--duration-base) var(--ease-standard);
    }
    .caret.is-open {
        transform: rotate(180deg);
        color: var(--color-primary);
    }
    .reply {
        margin-inline-start: 38px;
        padding-inline-start: 14px;
        border-inline-start: 2px solid var(--color-secondary);
    }
    .back {
        bottom: max(24px, env(safe-area-inset-bottom));
        background: color-mix(in srgb, var(--color-primary) 72%, black);
        box-shadow: 0 10px 28px rgb(17 27 25 / 0.22);
    }

    @media (prefers-reduced-motion: reduce) {
        .caret,
        .question,
        .mark {
            transition: none;
        }
    }
</style>
