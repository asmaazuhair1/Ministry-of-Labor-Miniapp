<script lang="ts">
    import { slide } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import SearchInput from "@/components/search-input.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { DEMO_FAQS } from "@/config/demo/content.demo";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";

    /*
     * Help center. Questions hang on one thread; opening one turns its knot gold and
     * lets the answer unfold beneath it. One answer is open at a time.
     */
    let search = $state("");
    let openId = $state<string | null>(DEMO_FAQS[0]?.id ?? null);

    const visible = $derived.by(() => {
        const q = search.trim();
        return q ? DEMO_FAQS.filter((f) => f.question.includes(q) || f.answer.includes(q)) : DEMO_FAQS;
    });

    function toggle(id: string) {
        haptic("light");
        openId = openId === id ? null : id;
    }
    const unfold = () => ({ duration: reducedMotion() ? 0 : duration("slow"), easing: easing("decelerate") });
</script>

<div class="px-gutter pt-5 pb-10">
    <PageBanner title="كيف" accent="نساعدك؟" description="إجابات قصيرة لأكثر ما يُسأل عنه." />

    <div class="mt-5" in:rise={{ delay: stagger(1) }}>
        <SearchInput value={search} placeholder="ابحث في الأسئلة..." onInput={(v) => (search = v)} />
    </div>

    <section class="mt-6" aria-live="polite">
        {#if visible.length}
            <ul class="questions relative" in:rise={{ delay: stagger(2) }}>
                {#each visible as faq (faq.id)}
                    {@const isOpen = openId === faq.id}
                    <li class="relative ps-8">
                        <span class="knot" class:is-open={isOpen} aria-hidden="true"></span>
                        <button
                            type="button"
                            onclick={() => toggle(faq.id)}
                            aria-expanded={isOpen}
                            aria-controls="answer-{faq.id}"
                            class="flex min-h-14 w-full items-center gap-3 py-3 text-start"
                        >
                            <span
                                class="min-w-0 flex-1 text-headline transition-colors duration-[var(--duration-base)] {isOpen
                                    ? 'text-primary'
                                    : 'text-on-surface'}">{faq.question}</span
                            >
                            <span class="caret shrink-0 text-on-surface-muted" class:is-open={isOpen}>
                                <AppIcon name="caret-down" size={16} />
                            </span>
                        </button>
                        {#if isOpen}
                            <div id="answer-{faq.id}" transition:slide={unfold()}>
                                <p class="pb-5 text-[14px] leading-[24px] text-on-surface-variant">{faq.answer}</p>
                            </div>
                        {/if}
                    </li>
                {/each}
            </ul>
        {:else}
            <p class="py-10 text-center text-body text-on-surface-variant" in:rise>
                لم نجد سؤالاً يطابق «{search.trim()}».
            </p>
        {/if}
    </section>

    <!-- Still stuck -->
    <section class="ask relative mt-8 overflow-hidden rounded-card px-5 pt-5 pb-5" in:rise={{ delay: stagger(4) }}>
        <svg
            class="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full"
            viewBox="0 0 100 48"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M0 40 C30 40 36 12 60 14 S86 34 100 30"
                stroke="var(--color-secondary)"
                stroke-opacity="0.55"
                stroke-width="1.5"
                vector-effect="non-scaling-stroke"
            />
        </svg>
        <h2 class="relative text-title-2 text-on-surface">لم تجد جوابك؟</h2>
        <p class="relative mt-1 text-body text-on-surface-variant">
            افتح طلبك واحتفظ برقمه المرجعي. قنوات التواصل مع الدعم ستُضاف لاحقاً.
        </p>
        <button
            type="button"
            onclick={() => go("/requests")}
            class="pressable relative mt-4 inline-flex min-h-11 items-center gap-2 text-label text-primary"
        >
            فتح طلباتي <AppIcon name="arrow-left" size={16} weight="bold" />
        </button>
    </section>
</div>

<style>
    .questions::before {
        content: "";
        position: absolute;
        right: 6px;
        top: 28px;
        bottom: 28px;
        width: 1.5px;
        background: linear-gradient(to bottom, var(--color-secondary), var(--color-primary));
        opacity: 0.35;
    }
    .knot {
        position: absolute;
        right: 1.5px;
        top: 23px;
        width: 10px;
        height: 10px;
        rotate: 45deg;
        border-radius: 2px;
        border: 1.5px solid var(--color-primary);
        background: var(--color-surface);
        box-shadow: 0 0 0 5px var(--color-surface);
        transition:
            background-color var(--duration-base) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard),
            scale var(--duration-slow) var(--ease-spring);
    }
    .knot.is-open {
        border-color: var(--color-secondary);
        background: var(--color-secondary);
        scale: 1.25;
    }
    .caret {
        transition: rotate var(--duration-slow) var(--ease-standard);
    }
    .caret.is-open {
        rotate: 180deg;
    }
    .ask {
        background: linear-gradient(
            to left,
            color-mix(in srgb, var(--color-primary-container) 75%, var(--color-surface-container)),
            var(--color-surface-container)
        );
    }
    @media (prefers-reduced-motion: reduce) {
        .knot,
        .caret {
            transition: none;
        }
    }
</style>
