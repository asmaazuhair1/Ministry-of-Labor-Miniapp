<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import CountUp from "@/components/ui/count-up.svelte";
    import { reducedMotion, rise, stagger } from "@/utils/motion";
    import type { ServiceDetail } from "@/types/services";

    /*
     * "Doorway" — the opening of a service. The emblem stands in a white Baghdadi
     * doorway that rises from the card's floor; the same arch echoes outward in
     * hairlines that draw themselves once, then breathe very slowly. Text stays
     * still and quiet beside it, with the fee as the one number.
     */
    interface Props {
        service: ServiceDetail;
        categoryTitle?: string;
        fee: number;
    }
    const { service, categoryTitle = "", fee }: Props = $props();

    // Some services carry their category's own name — no need to say it twice.
    const kicker = $derived(categoryTitle === service.title ? "" : categoryTitle);

    /** Echo arches: half-width of each, drawn around the doorway (viewBox 0 0 240 240). */
    const ECHOES = [64, 82, 102, 124];
    const arch = (w: number) => `M${120 - w} 240 V${136} a${w} ${w} 0 0 1 ${w * 2} 0 V240`;
</script>

<header class="hero relative mb-4 overflow-hidden rounded-frame shadow-e1" in:rise>
    <div class="relative flex min-h-[208px] items-stretch">
        <!-- Words -->
        <div class="relative z-10 flex min-w-0 flex-1 flex-col py-5 ps-5">
            {#if kicker}
                <p
                    class="mb-2 flex items-center gap-2 text-caption text-on-surface-variant"
                    in:rise={{ delay: stagger(1) }}
                >
                    <span class="h-1.5 w-1.5 shrink-0 rotate-45 bg-secondary" aria-hidden="true"></span>
                    <span class="min-w-0">{kicker}</span>
                </p>
            {/if}
            <h1 class="text-title-2 text-on-surface" in:rise={{ delay: stagger(2) }}>{service.title}</h1>
            <p class="mt-1.5 text-body text-on-surface-variant" in:rise={{ delay: stagger(3) }}>
                {service.description}
            </p>

            <div class="mt-auto pt-5" in:rise={{ delay: stagger(4) }}>
                <p class="text-caption text-on-surface-variant">رسم الخدمة</p>
                <p class="text-title-2 text-primary">
                    <CountUp value={fee} />
                    <span class="text-caption font-bold">د.ع</span>
                </p>
            </div>
        </div>

        <!-- Doorway -->
        <div class="relative w-[132px] shrink-0 max-[340px]:w-[112px]" aria-hidden="true">
            <svg
                class="echoes pointer-events-none absolute bottom-0 left-1/2 h-[240px] w-[240px] -translate-x-1/2 text-primary"
                viewBox="0 0 240 240"
                fill="none"
            >
                {#each ECHOES as w, i (w)}
                    <path
                        class="echo"
                        d={arch(w)}
                        pathLength="1"
                        stroke={i === 0 ? "var(--color-secondary)" : "currentColor"}
                        stroke-width="1.25"
                        style="--o:{[0.75, 0.3, 0.2, 0.12][i]}; --d:{reducedMotion() ? 0 : 180 + i * 140}ms; --b:{i}"
                    />
                {/each}
            </svg>
            <span
                class="door absolute bottom-0 left-1/2 grid h-[152px] w-[104px] -translate-x-1/2 place-items-center bg-surface-container"
                style="view-transition-name: service-icon-{service.id}"
            >
                <span class="emblem">
                    {#if service.logo}
                        <img
                            src={service.logo}
                            alt=""
                            draggable="false"
                            class="h-[88px] w-[88px] rounded-full object-cover contrast-[1.03] brightness-[1.02]"
                        />
                    {:else}
                        <AppIcon name={service.icon} size={48} weight="duotone" class="text-primary" />
                    {/if}
                </span>
            </span>
        </div>
    </div>
</header>

<style>
    .hero {
        background: linear-gradient(
            to left,
            var(--color-surface-container) 20%,
            color-mix(in srgb, var(--color-primary-container) 55%, var(--color-surface-container)) 100%
        );
    }
    /* The echoes dissolve before they reach the words. */
    .echoes {
        mask-image: linear-gradient(to right, black 62%, transparent 80%);
    }
    .door {
        border-radius: 52px 52px 0 0;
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
        .echo {
            animation: none;
        }
    }
</style>
