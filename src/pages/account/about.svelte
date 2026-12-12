<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { appConfig } from "@/config/app.config";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { getServices } from "@/pages/services/service";
    import { pop, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import type { ServiceSummary } from "@/types/services";

    /*
     * About as an orbit: the ministry's emblem at the centre and its services circling
     * it very slowly. Each is a doorway into that service. The orbit rests while it is
     * touched or focused, and stands still under reduced motion.
     */
    const servicesQuery = createQuery<ServiceSummary[]>({ key: "about-services", fetcher: getServices });
    const moons = $derived((servicesQuery.data ?? []).filter((s) => s.logo));

    const LINKS = [
        { label: "المساعدة", icon: "chat", path: "/account/help" },
        { label: "الخصوصية", icon: "lock", path: "/account/privacy" },
        { label: "الشروط", icon: "scroll", path: "/account/terms" },
    ];
</script>

<div class="overflow-hidden pb-10">
    <div class="px-gutter pt-5">
        <PageBanner title="حول" accent="التطبيق" description="الإصدار 1.0.0" />
    </div>
    <section class="space relative grid place-items-center">
        <span class="outer" aria-hidden="true"></span>
        <span class="path" aria-hidden="true"></span>

        <div class="orbit">
            {#each moons as service, i (service.id)}
                <span class="spoke" style="--a:{(360 / moons.length) * i}deg">
                    <button
                        type="button"
                        onclick={() => go(`/services/${service.id}`)}
                        aria-label={service.title}
                        class="moon"
                        in:pop|global={{ delay: reducedMotion() ? 0 : 300 + i * 90 }}
                    >
                        <img
                            src={service.logo}
                            alt=""
                            draggable="false"
                            class="h-full w-full rounded-full object-cover"
                        />
                    </button>
                </span>
            {/each}
        </div>

        <div class="core grid place-items-center rounded-full bg-surface-container" in:pop={{ delay: 80 }}>
            <img
                src="/logo.png"
                alt="شعار وزارة العمل والشؤون الاجتماعية"
                draggable="false"
                class="h-[84%] w-[84%] object-contain"
            />
        </div>
    </section>

    <div class="px-gutter text-center">
        <h1 class="text-title-1 text-on-surface" in:rise={{ delay: stagger(3) }}>{appConfig.metadata.ministryName}</h1>
        <p
            class="mx-auto mt-3 max-w-[310px] text-[14px] leading-[24px] text-on-surface-variant"
            in:rise={{ delay: stagger(5) }}
        >
            خدمات الوزارة في مكان واحد: تقدّم طلبك، وتتابع مراحله، وتطّلع على الأخبار والقوانين.
        </p>

        <ul class="mx-auto mt-8 grid max-w-[320px] grid-cols-3" in:rise={{ delay: stagger(7) }}>
            {#each LINKS as link (link.path)}
                <li>
                    <button
                        type="button"
                        onclick={() => go(link.path)}
                        class="pressable group flex w-full flex-col items-center gap-2 py-1"
                    >
                        <span
                            class="grid h-14 w-14 place-items-center rounded-full bg-primary-container/60 text-primary transition-colors group-active:bg-primary-container"
                        >
                            <AppIcon name={link.icon} size={24} weight="duotone" />
                        </span>
                        <span class="text-label text-on-surface">{link.label}</span>
                    </button>
                </li>
            {/each}
        </ul>

        <p class="mt-9 text-caption text-on-surface-variant">
            {appConfig.metadata.country} · الإصدار <bdi dir="ltr">1.0.0</bdi> · نسخة تجريبية
        </p>
    </div>
</div>

<style>
    .space {
        --r: min(37vw, 142px);
        --moon: 58px;
        height: calc(var(--r) * 2 + 118px);
        background: radial-gradient(
            closest-side,
            color-mix(in srgb, var(--color-primary-container) 85%, transparent),
            transparent
        );
    }
    .core {
        position: relative;
        width: calc(var(--r) * 0.92);
        height: calc(var(--r) * 0.92);
        box-shadow: 0 10px 40px color-mix(in srgb, var(--color-primary) 18%, transparent);
    }
    .path,
    .outer {
        position: absolute;
        left: 50%;
        top: 50%;
        border-radius: 50%;
        transform: translate(-50%, -50%);
    }
    .path {
        width: calc(var(--r) * 2);
        height: calc(var(--r) * 2);
        border: 1px solid color-mix(in srgb, var(--color-primary) 22%, transparent);
    }
    .outer {
        width: calc(var(--r) * 1.3);
        height: calc(var(--r) * 1.3);
        border: 1px dashed color-mix(in srgb, var(--color-secondary) 60%, transparent);
        animation: spin-back 90s linear infinite;
    }
    .orbit {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 0;
        height: 0;
        animation: spin 120s linear infinite;
    }
    .spoke {
        position: absolute;
        left: 0;
        top: 0;
        width: 0;
        height: 0;
        transform: rotate(var(--a)) translateY(calc(var(--r) * -1)) rotate(calc(var(--a) * -1));
    }
    .moon {
        position: absolute;
        left: calc(var(--moon) / -2);
        top: calc(var(--moon) / -2);
        width: var(--moon);
        height: var(--moon);
        border-radius: 50%;
        background: var(--color-surface-container);
        box-shadow:
            0 0 0 4px var(--color-surface),
            0 4px 14px rgb(17 27 25 / 0.1);
        animation: upright 120s linear infinite;
        transition: scale var(--duration-base) var(--ease-spring);
    }
    .moon:active {
        scale: 1.12;
    }
    .space:active .orbit,
    .space:active .moon,
    .space:focus-within .orbit,
    .space:focus-within .moon {
        animation-play-state: paused;
    }
    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }
    @keyframes upright {
        to {
            rotate: -360deg;
        }
    }
    @keyframes spin-back {
        to {
            transform: translate(-50%, -50%) rotate(-360deg);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .orbit,
        .moon,
        .outer {
            animation: none;
        }
    }
</style>
