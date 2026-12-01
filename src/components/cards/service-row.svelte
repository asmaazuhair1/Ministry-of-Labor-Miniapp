<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import type { ServiceSummary } from "@/types/services";

    /*
     * Service card. The emblem stands in a small doorway that rises from the card's
     * floor, with its arch echoing outward in hairlines — the same doorway that opens
     * the service's own page. It rises as the card scrolls into view and its light
     * widens under the finger. A closed service keeps its door shut: no echoes, no
     * colour, and it says so.
     */
    interface Props {
        service: ServiceSummary;
        categoryTitle?: string;
        onClick: (id: string) => void;
    }
    const { service, categoryTitle, onClick }: Props = $props();

    const closed = $derived(service.availability !== "available");
    const badge = $derived(service.availability === "soon" ? "قريباً" : "منتهية");

    /** Arches around the doorway, in a 124×120 box standing on its floor. */
    const ECHOES = [42, 50, 59];
    const arch = (w: number) => `M${62 - w} 120 V${64} a${w} ${w} 0 0 1 ${w * 2} 0 V120`;

    let seen = $state(false);
    function watch(node: Element) {
        if (typeof IntersectionObserver === "undefined") {
            seen = true;
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                seen = true;
                io.disconnect();
            },
            { threshold: 0.35 },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<button
    type="button"
    use:watch
    onclick={() => onClick(service.id)}
    class="card pressable group relative flex min-h-[124px] w-full items-center overflow-hidden rounded-card py-4 ps-[128px] pe-4 max-[340px]:ps-[98px] max-[340px]:pe-3 text-start shadow-e1 active:shadow-none {seen
        ? 'is-seen'
        : ''} {closed ? 'is-closed' : ''}"
>
    <!-- Doorway -->
    <span class="scene" aria-hidden="true">
        {#if !closed}
            <svg class="echoes" width="124" height="120" viewBox="0 0 124 120" fill="none">
                {#each ECHOES as w, i (w)}
                    <path
                        d={arch(w)}
                        pathLength="1"
                        class="echo"
                        stroke={i === 0 ? "var(--color-secondary)" : "var(--color-primary)"}
                        style="--o:{[0.8, 0.38, 0.2][i]}; --i:{i}"
                    />
                {/each}
            </svg>
        {/if}
        <span class="door" style="view-transition-name: service-icon-{service.id}">
            <span class="emblem">
                {#if service.logo}
                    <img
                        src={service.logo}
                        alt=""
                        draggable="false"
                        class="h-[58px] w-[58px] rounded-full object-cover"
                    />
                {:else}
                    <AppIcon name={service.icon} size={32} weight="duotone" class="text-primary" />
                {/if}
            </span>
        </span>
    </span>

    <span class="relative min-w-0 flex-1">
        <span class="text-headline line-clamp-3 {closed ? 'text-on-surface-variant' : 'text-on-surface'}"
            >{service.title}</span
        >
        <span class="mt-1 text-caption text-on-surface-variant line-clamp-2">{service.description}</span>
        <span class="mt-2 flex items-center gap-2 text-caption">
            {#if closed}
                <span class="font-bold text-on-surface-variant">{badge}</span>
                {#if categoryTitle}<span class="h-3 w-px bg-outline" aria-hidden="true"></span>{/if}
            {:else if categoryTitle}
                <span class="h-1.5 w-1.5 shrink-0 rotate-45 bg-secondary" aria-hidden="true"></span>
            {/if}
            {#if categoryTitle}
                <span class="min-w-0 {closed ? 'text-on-surface-variant' : 'text-primary'}">{categoryTitle}</span>
            {/if}
        </span>
    </span>

    <span
        class="relative ms-2 shrink-0 transition-transform duration-[var(--duration-base)] group-active:-translate-x-1 {closed
            ? 'text-on-surface-muted'
            : 'text-primary'}"
        aria-hidden="true"
    >
        <AppIcon name="arrow-left" size={18} />
    </span>
</button>

<style>
    .card {
        background: linear-gradient(
            to left,
            color-mix(in srgb, var(--color-primary-container) 85%, var(--color-surface-container)),
            var(--color-surface-container) 58%
        );
    }
    .card.is-closed {
        background: linear-gradient(to left, var(--color-surface-container-high), var(--color-surface-container) 58%);
    }
    .scene {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 124px;
        height: 120px;
        transform-origin: bottom right;
    }
    @media (max-width: 340px) {
        .scene {
            transform: scale(0.78);
        }
    }
    /* Echoes dissolve before they reach the words. */
    .echoes {
        position: absolute;
        inset: 0;
        mask-image: linear-gradient(to left, black 72%, transparent);
        transform-origin: bottom center;
        transition: transform var(--duration-slow) var(--ease-decelerate);
    }
    .echo {
        stroke-width: 1.25;
        opacity: var(--o);
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 1.01;
        transition: stroke-dashoffset 1100ms var(--ease-standard) calc(150ms + var(--i) * 130ms);
    }
    .is-seen .echo {
        stroke-dashoffset: 0;
    }
    .card:active .echoes {
        transform: scale(1.06);
    }
    .door {
        position: absolute;
        left: 50%;
        bottom: 0;
        display: grid;
        place-items: center;
        width: 70px;
        height: 92px;
        margin-left: -35px;
        border-radius: 35px 35px 0 0;
        background: var(--color-surface-container);
        transform: translateY(34px);
        transition: transform 900ms var(--ease-decelerate);
    }
    .is-seen .door {
        transform: none;
    }
    .emblem {
        display: grid;
        place-items: center;
        opacity: 0;
        transition: opacity 700ms var(--ease-standard) 250ms;
    }
    .is-seen .emblem {
        opacity: 1;
    }
    .is-closed .emblem {
        filter: grayscale(1);
    }
    .is-closed.is-seen .emblem {
        opacity: 0.45;
    }
    @media (prefers-reduced-motion: reduce) {
        .echo,
        .echoes,
        .door,
        .emblem {
            transition: none;
        }
    }
</style>
