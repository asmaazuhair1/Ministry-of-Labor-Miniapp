<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import CountUp from "@/components/ui/count-up.svelte";
    import { reducedMotion, rise, stagger } from "@/utils/motion";
    import type { ServiceDetail } from "@/types/services";

    /*
     * "Doorway" — the opening of a service. A small white Baghdadi doorway with the
     * emblem stands on the title's row; its arch echoes outward in hairlines that
     * draw themselves once, then breathe slowly. The description sits under the
     * title. The card ends in a soft ground under a gold thread, where the category
     * and the fee share one line, parted by a small sun on the crest.
     */
    interface Props {
        service: ServiceDetail;
        categoryTitle?: string;
        fee: number;
    }
    const { service, categoryTitle = "", fee }: Props = $props();

    /** Echo arches: half-widths around the doorway, in a 68×58 box. */
    const ECHOES = [24, 28.5, 33];
    const arch = (w: number) => `M${34 - w} 58 V${34} a${w} ${w} 0 0 1 ${w * 2} 0 V58`;
    /** The ground's top edge, in a 100×16 box. */
    const CREST = "M0 15 Q50 -9 100 15";
</script>

<header class="hero relative mb-4 overflow-hidden rounded-frame px-5 pt-5 shadow-e1" in:rise>
    <div class="flex items-start gap-3.5">
        <!-- Doorway -->
        <div class="relative h-[58px] w-[68px] shrink-0" aria-hidden="true">
            <svg class="echoes absolute inset-0 text-primary" width="68" height="58" viewBox="0 0 68 58" fill="none">
                {#each ECHOES as w, i (w)}
                    <path
                        class="echo"
                        d={arch(w)}
                        pathLength="1"
                        stroke={i === 0 ? "var(--color-secondary)" : "currentColor"}
                        stroke-width="1.25"
                        style="--o:{[0.8, 0.4, 0.22][i]}; --d:{reducedMotion() ? 0 : 180 + i * 140}ms; --b:{i}"
                    />
                {/each}
            </svg>
            <span
                class="door absolute bottom-0 left-[14px] grid h-[46px] w-[40px] place-items-center bg-surface-container"
                style="view-transition-name: service-icon-{service.id}"
            >
                <span class="emblem">
                    {#if service.logo}
                        <img
                            src={service.logo}
                            alt=""
                            draggable="false"
                            class="h-[36px] w-[36px] rounded-full object-cover contrast-[1.03] brightness-[1.02]"
                        />
                    {:else}
                        <AppIcon name={service.icon} size={22} weight="duotone" class="text-primary" />
                    {/if}
                </span>
            </span>
        </div>

        <!-- Title on the doorway's row, description right under it -->
        <div class="min-w-0 flex-1 pt-[17px]">
            <h1 class="text-title-2 text-on-surface" in:rise={{ delay: stagger(2) }}>{service.title}</h1>
            <p class="mt-0.5 text-body text-on-surface-variant" in:rise={{ delay: stagger(3) }}>
                {service.description}
            </p>
        </div>
    </div>

    <!-- Ground: category and fee on one line -->
    <div class="relative -mx-5 mt-4 pt-4">
        <svg
            class="absolute inset-x-0 top-0 h-4 w-full"
            viewBox="0 0 100 16"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
        >
            <path d="{CREST} V16 H0 Z" class="ground-fill" />
            <g class="crest">
                <path d={CREST} stroke="var(--color-secondary)" stroke-width="1.5" vector-effect="non-scaling-stroke" />
            </g>
        </svg>
        <span class="sun" aria-hidden="true"></span>

        <div class="ground flex items-center justify-between gap-5 px-5 pt-1 pb-3.5" in:rise={{ delay: stagger(4) }}>
            <p class="flex min-w-0 items-center gap-2 text-label text-on-surface">
                <AppIcon name="tag" size={18} weight="duotone" class="shrink-0 text-primary" />
                <span class="sr-only">التصنيف:</span>
                <span class="min-w-0">{categoryTitle}</span>
            </p>
            <p class="flex shrink-0 items-baseline gap-1 text-primary">
                <span class="sr-only">رسم الخدمة:</span>
                <CountUp value={fee} class="text-title-2" />
                <span class="text-caption font-bold">د.ع</span>
            </p>
        </div>
    </div>
</header>

<style>
    .hero {
        background: linear-gradient(
            to right,
            var(--color-surface-container) 35%,
            color-mix(in srgb, var(--color-primary-container) 55%, var(--color-surface-container)) 100%
        );
    }
    /* The arches rise out of the card and dissolve at their feet. */
    .echoes {
        mask-image: linear-gradient(to bottom, black 70%, transparent);
    }
    .door {
        border-radius: 20px 20px 5px 5px;
    }
    .ground-fill {
        fill: color-mix(in srgb, var(--color-primary-container) 60%, var(--color-surface-container));
    }
    .ground {
        background: color-mix(in srgb, var(--color-primary-container) 60%, var(--color-surface-container));
    }
    .crest {
        animation: wipe 1300ms var(--ease-standard) 350ms both;
    }
    .sun {
        position: absolute;
        left: 50%;
        top: 3px;
        width: 8px;
        height: 8px;
        margin: -4px;
        border-radius: 50%;
        background: var(--color-secondary);
        box-shadow:
            0 0 0 3px var(--color-surface-container),
            0 0 18px 8px color-mix(in srgb, var(--color-secondary) 28%, transparent);
        animation: settle var(--duration-hero) var(--ease-decelerate) 900ms both;
    }
    .emblem {
        animation: settle var(--duration-hero) var(--ease-decelerate) 240ms both;
    }
    .echo {
        opacity: var(--o);
        stroke-dasharray: 1;
        animation:
            draw 1100ms var(--ease-standard) var(--d) both,
            breathe 7s ease-in-out calc(1600ms + var(--b) * 500ms) infinite;
    }
    @keyframes draw {
        from {
            stroke-dashoffset: 1;
        }
        to {
            stroke-dashoffset: 0;
        }
    }
    @keyframes wipe {
        from {
            clip-path: inset(-4px 0 -4px 100%);
        }
        to {
            clip-path: inset(-4px 0 -4px 0);
        }
    }
    @keyframes breathe {
        50% {
            opacity: calc(var(--o) * 0.45);
        }
    }
    @keyframes settle {
        from {
            opacity: 0;
            transform: translateY(14px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .emblem,
        .echo,
        .crest,
        .sun {
            animation: none;
        }
    }
</style>
