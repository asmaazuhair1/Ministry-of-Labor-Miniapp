<script lang="ts">
    import { onDestroy, tick } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { DEMO_FAQS } from "@/config/demo/content.demo";
    import { pop, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import type { FaqItem } from "@/types/content";

    /*
     * Help as a conversation of ready answers. The citizen taps a question, it joins
     * the talk, three dots breathe for a moment, and the answer arrives. What has not
     * been asked yet stays below as the next things to say.
     */
    let asked = $state<{ faq: FaqItem; ready: boolean }[]>([]);
    let end = $state<HTMLElement | null>(null);
    let timer: ReturnType<typeof setTimeout> | undefined;

    const remaining = $derived(DEMO_FAQS.filter((f) => !asked.some((a) => a.faq.id === f.id)));
    const waiting = $derived(asked.some((a) => !a.ready));

    async function reveal() {
        await tick();
        end?.scrollIntoView({ block: "end", behavior: reducedMotion() ? "auto" : "smooth" });
    }

    function ask(faq: FaqItem) {
        if (waiting) return;
        haptic("light");
        asked.push({ faq, ready: false });
        reveal();
        timer = setTimeout(
            () => {
                asked[asked.length - 1].ready = true;
                reveal();
            },
            reducedMotion() ? 0 : 850,
        );
    }

    function restart() {
        clearTimeout(timer);
        asked = [];
        window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    }

    onDestroy(() => clearTimeout(timer));
</script>

{#snippet avatar()}
    <span
        class="grid h-9 w-9 shrink-0 place-items-center self-end rounded-full bg-surface-container shadow-e1"
        aria-hidden="true"
    >
        <img src="/logo.png" alt="" class="h-7 w-7 object-contain" />
    </span>
{/snippet}

<div class="px-gutter pt-8 pb-10">
    <h1 class="sr-only">مركز المساعدة</h1>

    <div class="flex flex-col gap-4" role="log" aria-live="polite">
        <div class="flex gap-2.5 pe-10" in:rise>
            {@render avatar()}
            <div class="bubble them">
                <p class="text-title-2 text-on-surface">أهلاً بك،</p>
                <p class="mt-1 text-[14px] leading-[23px] text-on-surface-variant">
                    بماذا نساعدك؟ اختر سؤالاً لتصلك إجابته مباشرة.
                </p>
            </div>
        </div>

        {#each asked as item (item.faq.id)}
            <div class="flex justify-end ps-14" in:rise|global>
                <p class="bubble me text-label leading-[21px]">{item.faq.question}</p>
            </div>
            <div class="flex gap-2.5 pe-10">
                {@render avatar()}
                {#if item.ready}
                    <p class="bubble them text-[14px] leading-[24px] text-on-surface" in:pop|global>
                        {item.faq.answer}
                    </p>
                {:else}
                    <span class="bubble them flex h-11 items-center gap-1.5" in:pop|global>
                        <span class="sr-only">جارٍ كتابة الإجابة</span>
                        {#each [0, 1, 2] as i (i)}
                            <span class="dot" style="--i:{i}" aria-hidden="true"></span>
                        {/each}
                    </span>
                {/if}
            </div>
        {/each}
    </div>

    <!-- What to say next -->
    <div class="mt-7">
        {#if remaining.length}
            <ul class="flex flex-col items-end gap-2.5" aria-label="أسئلة شائعة">
                {#each remaining as faq, i (faq.id)}
                    <li class="max-w-[88%]" in:rise={{ delay: stagger(i + 2) }}>
                        <button
                            type="button"
                            disabled={waiting}
                            onclick={() => ask(faq)}
                            class="suggestion pressable min-h-11 px-4 py-2.5 text-start text-label leading-[20px] text-primary"
                        >
                            {faq.question}
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}

        {#if asked.length && !waiting}
            <div class="mt-7 flex flex-wrap items-center justify-center gap-x-6" in:rise>
                <button
                    type="button"
                    onclick={restart}
                    class="pressable inline-flex min-h-11 items-center gap-2 text-label text-on-surface-variant"
                >
                    <AppIcon name="reload" size={16} /> من البداية
                </button>
                <button
                    type="button"
                    onclick={() => go("/requests")}
                    class="pressable inline-flex min-h-11 items-center gap-2 text-label text-primary"
                >
                    <AppIcon name="files" size={16} /> فتح طلباتي
                </button>
            </div>
        {/if}

        <p class="mt-6 text-center text-caption text-on-surface-variant">
            إجابات جاهزة. قنوات التواصل مع الدعم ستُضاف لاحقاً.
        </p>
    </div>
    <div bind:this={end} class="h-px scroll-mb-4"></div>
</div>

<style>
    .bubble {
        padding: 12px 16px;
    }
    .them {
        border-radius: 20px 20px 4px 20px;
        background: var(--color-surface-container);
        box-shadow: var(--shadow-e1);
        transform-origin: bottom right;
    }
    .me {
        border-radius: 20px 20px 20px 4px;
        background: linear-gradient(150deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 78%, black));
        color: var(--color-on-primary);
    }
    .suggestion {
        border: 1.5px solid color-mix(in srgb, var(--color-primary) 30%, transparent);
        border-radius: 20px 20px 20px 4px;
        transition:
            background-color var(--duration-fast) var(--ease-standard),
            opacity var(--duration-base) var(--ease-standard);
    }
    .suggestion:active {
        background: var(--color-primary-container);
    }
    .suggestion:disabled {
        opacity: 0.45;
    }
    .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--color-secondary);
        animation: breathe 1.1s ease-in-out calc(var(--i) * 160ms) infinite;
    }
    @keyframes breathe {
        0%,
        100% {
            opacity: 0.25;
            transform: none;
        }
        40% {
            opacity: 1;
            transform: translateY(-3px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .dot {
            animation: none;
        }
    }
</style>
