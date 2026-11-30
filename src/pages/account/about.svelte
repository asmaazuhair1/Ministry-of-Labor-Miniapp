<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import CountUp from "@/components/ui/count-up.svelte";
    import { appConfig } from "@/config/app.config";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { getCategories, getServices } from "@/pages/services/service";
    import { arabicCountNoun } from "@/utils/format.util";
    import { rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import type { ServiceCategory, ServiceSummary } from "@/types/services";

    /*
     * About. The splash's embrace, standing still: teal and gold threads wrap the
     * emblem, and the page continues quietly under a horizon.
     */
    const servicesQuery = createQuery<ServiceSummary[]>({ key: "about-services", fetcher: getServices });
    const categoriesQuery = createQuery<ServiceCategory[]>({ key: "about-categories", fetcher: getCategories });
    const services = $derived(servicesQuery.data?.length ?? 0);
    const categories = $derived(categoriesQuery.data?.length ?? 0);

    const LINKS = [
        { label: "مركز المساعدة", path: "/account/help" },
        { label: "سياسة الخصوصية", path: "/account/privacy" },
        { label: "الشروط والأحكام", path: "/account/terms" },
    ];

    /* Threads in a 480×260 canvas, emblem at (240, 122). */
    function thread(side: 1 | -1, i: number) {
        const r = 66 + i * 7 + (side === 1 ? 0 : 3.5);
        const edge = 240 + side * 250;
        const topY = 122 - r - 4 - i * 12;
        const endY = 122 + 70 + i * 7;
        return (
            `M${edge} ${topY} C${240 + side * 150} ${topY} ${240 + side * 110} ${122 - r} 240 ${122 - r} ` +
            `A${r} ${r} 0 0 ${side === 1 ? 0 : 1} 240 ${122 + r} ` +
            `C${240 + side * 110} ${122 + r} ${240 + side * 150} ${endY} ${edge} ${endY}`
        );
    }
    const THREADS = [0, 1, 2, 3].flatMap((i) => [
        { d: thread(1, i), gold: false, i },
        { d: thread(-1, i), gold: true, i },
    ]);
</script>

<div class="pb-10">
    <header class="sky relative h-[260px] overflow-hidden">
        <svg
            class="absolute top-0 left-1/2 h-[260px] w-[480px] -translate-x-1/2"
            viewBox="0 0 480 260"
            fill="none"
            aria-hidden="true"
        >
            {#each THREADS as t (t.d)}
                <path
                    class="thread"
                    d={t.d}
                    pathLength="1"
                    stroke={t.gold ? "var(--color-secondary)" : "var(--color-primary)"}
                    stroke-width={t.i === 0 ? 1.75 : 1.25}
                    stroke-linecap="round"
                    style="--o:{[0.85, 0.5, 0.32, 0.18][t.i]}; --i:{t.i}"
                />
            {/each}
        </svg>
        <img
            src="/logo.png"
            alt="شعار وزارة العمل والشؤون الاجتماعية"
            draggable="false"
            class="emblem absolute top-[76px] left-1/2 h-[92px] w-[92px] object-contain"
        />
    </header>

    <div class="px-gutter">
        <div class="text-center">
            <h1 class="text-title-1 text-on-surface" in:rise={{ delay: stagger(2) }}>
                {appConfig.metadata.ministryName}
            </h1>
            <p class="mt-1 text-body text-on-surface-variant" in:rise={{ delay: stagger(3) }}>
                {appConfig.metadata.country}
            </p>
            <p
                class="mx-auto mt-4 max-w-[320px] text-[14px] leading-[24px] text-on-surface-variant"
                in:rise={{ delay: stagger(4) }}
            >
                تطبيق يجمع خدمات الوزارة في مكان واحد: تقدّم طلبك، وتتابع مراحله، وتطّلع على الأخبار والقوانين.
            </p>
        </div>

        <dl class="mt-7 grid grid-cols-2 text-center" in:rise={{ delay: stagger(5) }}>
            <div class="flex flex-col-reverse">
                <dt class="text-caption text-on-surface-variant">
                    {arabicCountNoun(services, ["خدمة", "خدمتان", "خدمات", "خدمة"])}
                </dt>
                <dd class="text-display text-primary"><CountUp value={services} /></dd>
            </div>
            <div class="flex flex-col-reverse border-s border-outline-variant">
                <dt class="text-caption text-on-surface-variant">
                    {arabicCountNoun(categories, ["تصنيف", "تصنيفان", "تصنيفات", "تصنيفاً"])}
                </dt>
                <dd class="text-display text-secondary"><CountUp value={categories} /></dd>
            </div>
        </dl>

        <nav class="mt-8" aria-label="روابط" in:rise={{ delay: stagger(6) }}>
            <ul class="divide-y divide-outline-variant border-y border-outline-variant">
                {#each LINKS as link (link.path)}
                    <li>
                        <button
                            type="button"
                            onclick={() => go(link.path)}
                            class="group flex min-h-14 w-full items-center gap-3 text-start"
                        >
                            <span class="h-1.5 w-1.5 rotate-45 bg-secondary" aria-hidden="true"></span>
                            <span class="flex-1 text-headline text-on-surface">{link.label}</span>
                            <span
                                class="text-primary transition-transform duration-[var(--duration-fast)] group-active:-translate-x-1"
                            >
                                <AppIcon name="arrow-left" size={18} />
                            </span>
                        </button>
                    </li>
                {/each}
            </ul>
        </nav>

        <p class="mt-6 text-center text-caption text-on-surface-variant" in:rise={{ delay: stagger(7) }}>
            الإصدار <bdi dir="ltr">1.0.0</bdi> · نسخة تجريبية
        </p>
    </div>
</div>

<style>
    .sky {
        background:
            radial-gradient(
                220px 180px at 50% 122px,
                color-mix(in srgb, var(--color-primary-container) 80%, transparent),
                transparent
            ),
            var(--color-surface);
    }
    .thread {
        opacity: var(--o);
        stroke-dasharray: 1 1.02;
        animation:
            weave 1400ms cubic-bezier(0.45, 0.05, 0.15, 1) calc(var(--i) * 80ms) both,
            breathe 8s ease-in-out calc(2s + var(--i) * 500ms) infinite;
    }
    .emblem {
        transform: translateX(-50%);
        animation: arrive 800ms var(--ease-decelerate) 450ms both;
    }
    @keyframes weave {
        from {
            stroke-dashoffset: 1.01;
        }
    }
    @keyframes breathe {
        50% {
            opacity: calc(var(--o) * 0.55);
        }
    }
    @keyframes arrive {
        from {
            opacity: 0;
            scale: 0.92;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .thread,
        .emblem {
            animation: none;
        }
    }
</style>
