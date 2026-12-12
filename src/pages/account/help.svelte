<script lang="ts">
    import { onDestroy } from "svelte";
    import { slide } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import Button from "@/components/ui/button.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import Sheet from "@/components/ui/sheet.svelte";
    import { formatArabicNumber } from "@/utils/format.util";
    import { DEMO_CONTACT, DEMO_FAQS } from "@/config/demo/content.demo";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * "Ask us": each question is a quiet numbered card. Tapping one tints it, turns its
     * plus into a minus, and support "types" for a moment before the answer arrives in
     * a reply bubble inside the card. One answer is open at a time.
     */
    let openId = $state<string | null>(null);
    let contactOpen = $state(false);
    const CHANNELS = [
        {
            icon: "phone",
            label: "الهاتف",
            value: DEMO_CONTACT.phone,
            href: `tel:${DEMO_CONTACT.phone.replace(/\s/g, "")}`,
            ltr: true,
        },
        {
            icon: "envelope",
            label: "البريد الإلكتروني",
            value: DEMO_CONTACT.email,
            href: `mailto:${DEMO_CONTACT.email}`,
            ltr: true,
        },
        { icon: "clock", label: "أوقات الدوام", value: DEMO_CONTACT.workingHours, href: "", ltr: false },
    ];

    let typing = $state<string | null>(null);
    let timer: ReturnType<typeof setTimeout> | undefined;
    function toggle(id: string) {
        haptic("light");
        clearTimeout(timer);
        if (openId === id) {
            openId = null;
            typing = null;
            return;
        }
        openId = id;
        typing = reducedMotion() ? null : id;
        if (typing) timer = setTimeout(() => (typing = null), 900);
    }
    onDestroy(() => clearTimeout(timer));

    const unfold = () => ({
        duration: reducedMotion() ? 0 : duration("slow"),
        easing: easing("decelerate"),
    });
</script>

<div class="px-gutter pt-5 pb-10">
    <PageBanner title="مركز" accent="المساعدة" description="إجابات سريعة" />

    <!-- Reach a person: a calm card whose call button sends out a slow signal -->
    <section class="reach relative mt-5 flex items-center gap-3 overflow-hidden p-4 ps-5" in:rise>
        <div class="relative z-10 min-w-0 flex-1">
            <h2 class="text-[16px] leading-[24px] font-bold text-on-surface">هل لديك مشكلة؟</h2>
            <p class="mt-0.5 text-[13px] leading-[20px] text-on-surface-variant">اتصل بنا وسنساعدك في حلها</p>
        </div>
        <span class="relative z-10 grid shrink-0 place-items-center">
            <span class="signal" aria-hidden="true"></span>
            <span class="signal late" aria-hidden="true"></span>
            <button
                type="button"
                onclick={() => {
                    haptic("light");
                    contactOpen = true;
                }}
                class="call pressable relative flex h-12 items-center gap-2 rounded-[16px] px-5 text-label text-on-primary"
            >
                <AppIcon name="phone" size={18} weight="fill" /> اتصل بنا
            </button>
        </span>
    </section>

    <ul class="mt-4 flex flex-col gap-3" aria-label="أسئلة شائعة">
        {#each DEMO_FAQS as faq, i (faq.id)}
            {@const open = openId === faq.id}
            <li class="qcard {open ? 'is-open' : ''}" in:rise|global={{ delay: stagger(i + 1) }}>
                <button
                    type="button"
                    onclick={() => toggle(faq.id)}
                    aria-expanded={open}
                    aria-controls="answer-{faq.id}"
                    class="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-start"
                >
                    <span class="badge shrink-0 tabular-nums" aria-hidden="true">{formatArabicNumber(i + 1)}</span>
                    <span class="min-w-0 flex-1 text-[15px] leading-[24px] font-bold text-on-surface"
                        >{faq.question}</span
                    >
                    <span class="sign shrink-0" aria-hidden="true">
                        <AppIcon name={open ? "minus" : "plus"} size={22} />
                    </span>
                </button>

                {#if open}
                    <div id="answer-{faq.id}" class="flex items-start gap-3 px-4 pb-4" transition:slide={unfold()}>
                        {#if typing === faq.id}
                            <span class="bubble flex h-9 items-center gap-1 px-3.5">
                                <span class="sr-only">جارٍ كتابة الإجابة</span>
                                {#each [0, 1, 2] as d (d)}
                                    <span class="dot" style="--d:{d}" aria-hidden="true"></span>
                                {/each}
                            </span>
                            <span class="flex-1"></span>
                        {:else}
                            <p
                                class="bubble said min-w-0 flex-1 px-4 py-3.5 text-[14px] leading-[28px] text-on-surface-variant"
                            >
                                {faq.answer}
                            </p>
                        {/if}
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

<Sheet open={contactOpen} title="تواصل معنا" onClose={() => (contactOpen = false)}>
    <ul class="flex flex-col gap-2.5">
        {#each CHANNELS as channel (channel.label)}
            <li>
                <svelte:element
                    this={channel.href ? "a" : "div"}
                    href={channel.href || undefined}
                    class="channel flex min-h-[64px] items-center gap-3 rounded-field px-4 py-3 {channel.href
                        ? 'pressable'
                        : ''}"
                >
                    <span
                        class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-container text-primary"
                    >
                        <AppIcon name={channel.icon} size={20} />
                    </span>
                    <span class="min-w-0 flex-1">
                        <span class="block text-caption text-on-surface-muted">{channel.label}</span>
                        <span class="block truncate text-label text-on-surface"
                            >{#if channel.ltr}<bdi dir="ltr">{channel.value}</bdi>{:else}{channel.value}{/if}</span
                        >
                    </span>
                    {#if channel.href}
                        <AppIcon name="arrow-left" size={16} class="shrink-0 text-on-surface-muted" />
                    {/if}
                </svelte:element>
            </li>
        {/each}
    </ul>
    <Button variant="ghost" block class="mt-4" onclick={() => (contactOpen = false)}>إغلاق</Button>
</Sheet>

<style>
    .reach {
        border-radius: 20px;
        border: 1px solid var(--color-outline-variant);
        background:
            radial-gradient(
                60% 140% at 0% 50%,
                color-mix(in srgb, var(--color-primary-container) 80%, transparent),
                transparent 70%
            ),
            var(--color-surface-container);
        box-shadow: 0 6px 20px rgb(17 27 25 / 0.05);
    }
    .call {
        background: var(--color-primary);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--color-primary) 30%, transparent);
    }
    /* Two gold rings leave the button in turn, like a call going out. */
    .signal {
        position: absolute;
        inset: 0;
        border-radius: 16px;
        border: 1.5px solid var(--color-secondary);
        opacity: 0;
        animation: signal 3.2s var(--ease-decelerate) infinite;
    }
    .signal.late {
        animation-delay: 1.6s;
    }
    @keyframes signal {
        0% {
            opacity: 0.55;
            transform: scale(1);
        }
        70%,
        100% {
            opacity: 0;
            transform: scale(1.3, 1.6);
        }
    }
    .channel {
        background: var(--color-surface-container-high);
    }
    .qcard {
        overflow: hidden;
        border-radius: 20px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition:
            background-color var(--duration-base) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard),
            box-shadow var(--duration-base) var(--ease-standard);
    }
    .qcard.is-open {
        border-color: color-mix(in srgb, var(--color-primary) 45%, transparent);
        background: color-mix(in srgb, var(--color-primary-container) 55%, var(--color-surface-container));
        box-shadow: 0 6px 20px rgb(17 27 25 / 0.06);
    }
    .badge {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: var(--color-primary-container);
        color: var(--color-primary);
        font-size: 14px;
        font-weight: 700;
    }
    .is-open .badge {
        background: var(--color-surface-container);
    }
    .sign {
        display: grid;
        color: var(--color-primary);
    }
    .bubble {
        border-radius: 16px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transform-origin: top left;
    }
    .said {
        animation: arrive var(--duration-slow) var(--ease-decelerate) both;
    }
    .dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--color-primary);
        animation: breathe 1s ease-in-out calc(var(--d) * 150ms) infinite;
    }
    @keyframes breathe {
        0%,
        100% {
            opacity: 0.25;
            transform: none;
        }
        40% {
            opacity: 1;
            transform: translateY(-2px);
        }
    }
    @keyframes arrive {
        from {
            opacity: 0;
            transform: scale(0.96) translateY(4px);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }
    .avatar {
        background: color-mix(in srgb, var(--color-primary) 72%, black);
    }
    @media (prefers-reduced-motion: reduce) {
        .signal,
        .qcard,
        .said,
        .dot {
            transition: none;
            animation: none;
        }
    }
</style>
