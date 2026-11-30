<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { showAlert } from "@/store/alert-state";
    import { appLanguage, setLanguage, type AppLanguage } from "@/store/language-state";
    import { pop, rise, stagger } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";
    import { getProfile } from "./service";
    import type { UserProfile } from "@/types/profile";

    /*
     * Account. A soft teal sky with two slow waves carries the portrait tile, the
     * name (with a brush underline) and the phone; below it, one settings card.
     */
    const query = createQuery<UserProfile>({ key: "profile", fetcher: getProfile });
    const profile = $derived(query.data ?? null);

    const LANGUAGES: { id: AppLanguage; label: string }[] = [
        { id: "ar", label: "عربي" },
        { id: "ku", label: "کوردی" },
    ];

    const ROWS: { label: string; hint: string; icon: string; message?: string }[] = [
        { label: "مركز المساعدة", hint: "إجابات سريعة", icon: "question" },
        { label: "سياسة الخصوصية", hint: "حماية بياناتك", icon: "lock" },
        { label: "الشروط والأحكام", hint: "شروط الاستخدام", icon: "file-text" },
        {
            label: "حول التطبيق",
            hint: "الإصدار 1.0.0",
            icon: "info",
            message: "تطبيق وزارة العمل والشؤون الاجتماعية، الإصدار 1.0.0 (نسخة تجريبية).",
        },
    ];

    function open(row: (typeof ROWS)[number]) {
        showAlert({
            variant: "info",
            title: row.label,
            message: row.message ?? "هذه الميزة غير متاحة في النسخة التجريبية.",
        });
    }

    function choose(id: AppLanguage) {
        if (id === $appLanguage) return;
        haptic("light");
        setLanguage(id);
    }
</script>

{#snippet tile(icon: string)}
    <span
        class="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-frame border border-primary/15 bg-primary-container/45 text-primary"
        aria-hidden="true"
    >
        <AppIcon name={icon} size={20} weight="duotone" />
    </span>
{/snippet}

{#if query.isLoading}
    <Skeleton class="h-[204px] rounded-none" />
    <div class="px-gutter pt-5"><Skeleton class="h-[320px] rounded-[20px]" /></div>
{:else if profile}
    <div class="pb-6">
        <header class="sky relative h-[204px] overflow-hidden">
            <span class="mist" aria-hidden="true"></span>

            <span class="spark gem" style="left:62%; top:24px; --d:0s" aria-hidden="true"></span>
            <span class="spark" style="left:33%; top:22px; --d:1.4s" aria-hidden="true"></span>
            <span class="spark gem" style="left:12%; top:166px; --d:2.2s; z-index:2" aria-hidden="true"></span>
            <span class="spark" style="left:95%; top:156px; --d:0.8s; z-index:2" aria-hidden="true"></span>

            <!-- Waves -->
            <svg class="wave back" viewBox="0 0 800 80" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 34 C100 6 160 10 260 30 S420 52 520 24 S700 10 800 34 V80 H0 Z" />
            </svg>
            <svg class="wave front" viewBox="0 0 800 80" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 30 C110 44 180 58 290 44 S470 20 570 36 S720 52 800 30 V80 H0 Z" />
            </svg>
            <svg
                class="shore absolute inset-x-0 bottom-0 h-9 w-full"
                viewBox="0 0 400 36"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path d="M0 12 C70 22 130 38 220 30 S330 8 400 14 V36 H0 Z" fill="var(--color-surface)" />
            </svg>

            <div class="relative z-10 flex items-start gap-4 px-gutter pt-7">
                <span class="relative h-[92px] w-[92px] shrink-0" in:pop={{ delay: 80 }} aria-hidden="true">
                    <span class="blob"></span>
                    <span class="portrait absolute inset-0 grid place-items-center text-on-primary">
                        <AppIcon name="user" size={52} weight="duotone" />
                    </span>
                </span>

                <div class="min-w-0 flex-1 pt-2">
                    <h1 class="relative inline-block max-w-full pb-2 text-title-1 text-on-surface" in:rise>
                        <span class="block truncate">{profile.fullName}</span>
                        <svg
                            class="absolute inset-x-0 bottom-0 h-2 w-full"
                            viewBox="0 0 120 8"
                            preserveAspectRatio="none"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                class="brush"
                                d="M118 5.5 C90 1.5 40 1 2 4.5"
                                stroke-width="3"
                                stroke-linecap="round"
                                vector-effect="non-scaling-stroke"
                            />
                        </svg>
                    </h1>
                    <p class="mt-2.5 flex items-center gap-1.5" in:rise={{ delay: stagger(2) }}>
                        <span
                            class="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] bg-surface-container text-primary shadow-e1"
                            aria-hidden="true"
                        >
                            <AppIcon name="phone" size={14} weight="fill" />
                        </span>
                        <span class="text-headline font-normal text-on-surface-variant tabular-nums" dir="ltr"
                            >{profile.phone}</span
                        >
                    </p>
                </div>
            </div>
        </header>

        <!-- Settings -->
        <section class="px-3.5 pt-5" in:rise={{ delay: stagger(1) }} aria-label="الإعدادات">
            <div
                class="divide-y divide-outline-variant overflow-hidden rounded-[20px] border border-outline-variant bg-surface-container shadow-e2"
            >
                <div class="flex min-h-16 items-center gap-3 px-3.5 py-2.5">
                    {@render tile("globe")}
                    <span class="min-w-0 flex-1">
                        <span class="block text-headline text-on-surface">اللغة</span>
                        <span class="block text-caption text-on-surface-variant">لغة واجهة التطبيق</span>
                    </span>
                    <div
                        class="relative grid shrink-0 grid-cols-2 rounded-full border border-primary/15 bg-primary-container/40 p-px"
                        role="radiogroup"
                        aria-label="لغة التطبيق"
                    >
                        <span
                            class="knob absolute inset-y-px w-[calc(50%-1px)] rounded-full"
                            style="right:1px; transform: translateX({$appLanguage === 'ar' ? '0' : '-100%'})"
                            aria-hidden="true"
                        ></span>
                        {#each LANGUAGES as lang (lang.id)}
                            <button
                                type="button"
                                role="radio"
                                aria-checked={$appLanguage === lang.id}
                                onclick={() => choose(lang.id)}
                                class="hit relative h-8 px-3 text-label transition-colors duration-[var(--duration-base)] {$appLanguage ===
                                lang.id
                                    ? 'text-on-primary'
                                    : 'text-on-surface'}">{lang.label}</button
                            >
                        {/each}
                    </div>
                </div>

                {#each ROWS as row, i (row.label)}
                    <button
                        type="button"
                        onclick={() => open(row)}
                        in:rise|global={{ delay: stagger(i + 2) }}
                        class="group flex min-h-16 w-full items-center gap-3 px-3.5 py-2.5 text-start transition-colors duration-[var(--duration-fast)] active:bg-primary-container/30"
                    >
                        {@render tile(row.icon)}
                        <span class="min-w-0 flex-1">
                            <span class="block text-headline text-on-surface">{row.label}</span>
                            <span class="block text-caption text-on-surface-variant">{row.hint}</span>
                        </span>
                        <span
                            class="me-2 shrink-0 text-primary/60 transition-transform duration-[var(--duration-fast)] group-active:-translate-x-1"
                        >
                            <AppIcon name="caret-left" size={18} />
                        </span>
                    </button>
                {/each}
            </div>
        </section>
    </div>
{/if}

<style>
    .sky {
        background:
            radial-gradient(
                70% 90% at 72% 0%,
                color-mix(in srgb, var(--color-primary) 22%, transparent),
                transparent 70%
            ),
            linear-gradient(to left, var(--color-primary-container), var(--color-surface) 95%);
    }
    .mist {
        position: absolute;
        left: 6%;
        top: -10px;
        width: 60%;
        height: 170px;
        background: radial-gradient(closest-side, rgb(255 255 255 / 0.85), transparent);
        animation: drift 12s ease-in-out infinite alternate;
    }
    .wave {
        position: absolute;
        bottom: 0;
        left: -25%;
        width: 150%;
        height: 66px;
        animation: drift 14s ease-in-out infinite alternate;
    }
    .wave.back {
        bottom: 8px;
        fill: color-mix(in srgb, var(--color-primary) 14%, transparent);
    }
    .wave.front {
        fill: color-mix(in srgb, var(--color-primary) 17%, transparent);
        animation-duration: 10s;
        animation-direction: alternate-reverse;
    }
    .spark {
        position: absolute;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--color-primary);
        opacity: 0.35;
        animation: twinkle 4.5s ease-in-out var(--d) infinite;
    }
    .spark.gem {
        width: 5px;
        height: 5px;
        border-radius: 1px;
        background: var(--color-secondary);
        opacity: 0.75;
        rotate: 45deg;
    }
    .portrait {
        border-radius: 24px;
        background:
            radial-gradient(90% 90% at 22% 12%, rgb(255 255 255 / 0.32), transparent 60%),
            linear-gradient(150deg, var(--color-primary) 10%, color-mix(in srgb, var(--color-primary) 45%, black) 90%);
        box-shadow: 0 10px 24px color-mix(in srgb, var(--color-primary) 28%, transparent);
    }
    .blob {
        position: absolute;
        inset: -5px -5px -4px -10px;
        border-radius: 34% 30% 38% 28% / 30% 36% 28% 40%;
        transform: rotate(6deg);
        background: color-mix(in srgb, var(--color-primary) 34%, transparent);
        animation: morph 12s ease-in-out infinite alternate;
    }
    .brush {
        stroke: color-mix(in srgb, var(--color-primary) 55%, var(--color-surface));
        animation: wipe 900ms var(--ease-decelerate) 350ms both;
    }
    .knob {
        background: linear-gradient(150deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, black));
        transition: transform var(--duration-slow) var(--ease-spring);
    }
    /* 44px touch target around the 32px switch buttons. */
    .hit::after {
        content: "";
        position: absolute;
        inset: -6px 0;
    }
    @keyframes drift {
        from {
            transform: translateX(-3%);
        }
        to {
            transform: translateX(3%);
        }
    }
    @keyframes morph {
        to {
            border-radius: 28% 38% 30% 36% / 38% 28% 36% 30%;
            transform: rotate(-3deg);
        }
    }
    @keyframes twinkle {
        50% {
            opacity: 0.12;
        }
    }
    @keyframes wipe {
        from {
            clip-path: inset(-6px 0 -6px 100%);
        }
        to {
            clip-path: inset(-6px -6px -6px -6px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .mist,
        .wave,
        .spark,
        .blob,
        .brush {
            animation: none;
        }
        .knob {
            transition: none;
        }
    }
</style>
