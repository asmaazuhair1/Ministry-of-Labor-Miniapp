<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import type { ServiceSummary } from "@/types/services";

    /*
     * Service card. Each card holds one bend of a river: calm water on the right with
     * the service's emblem floating in it, and a gold shoreline. Bends alternate and
     * meet edge to edge, so a list of cards reads as one river winding down the page.
     * The shoreline draws downward as the card arrives and the current drifts slowly.
     * A closed service is a dry bend: no gold, no current, no colour.
     */
    interface Props {
        service: ServiceSummary;
        /** Position in the list, so neighbouring bends join. */
        index?: number;
        onClick: (id: string) => void;
    }
    const { service, index = 0, onClick }: Props = $props();

    const closed = $derived(service.availability !== "available");
    const badge = $derived(service.availability === "soon" ? "قريباً" : "منتهية");

    /* Half a wave per card, in a 160×112 box whose right edge is the card's. */
    const out = $derived(index % 2 === 0);
    const bend = (x: number, reach: number) => `M${x} 0 C${x - reach} 34 ${x - reach} 78 ${x} 112`;
    const shore = $derived(bend(48, out ? 28 : -28));
    const currents = $derived([
        bend(64, out ? 25 : -25),
        bend(82, out ? 22 : -22),
        bend(104, out ? 18 : -18),
        bend(130, out ? 14 : -14),
    ]);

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
            { threshold: 0.3 },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<button
    type="button"
    use:watch
    onclick={() => onClick(service.id)}
    class="card pressable group relative flex h-[112px] w-full items-center overflow-hidden rounded-card bg-surface-container pe-5 text-start shadow-e1 active:shadow-none {seen
        ? 'is-seen'
        : ''} {closed ? 'is-closed' : ''} {out ? 'bends-out' : ''}"
>
    <!-- The bend -->
    <svg class="water" viewBox="0 0 160 112" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="{shore} H160 V0 Z" class="fill" />
        {#if !closed}
            {#each currents as d, i (i)}
                <path {d} class="current" style="--i:{i}" vector-effect="non-scaling-stroke" />
            {/each}
            <g class="shore">
                <path d={shore} class="thread" vector-effect="non-scaling-stroke" />
            </g>
        {/if}
    </svg>
    <span
        class="float {out ? 'is-out' : ''}"
        aria-hidden="true"
        style="view-transition-name: service-icon-{service.id}"
    >
        {#if service.logo}
            <img src={service.logo} alt="" draggable="false" class="h-full w-full rounded-full object-cover" />
        {:else}
            <AppIcon name={service.icon} size={32} weight="duotone" class="text-primary" />
        {/if}
    </span>

    <span class="words relative min-w-0 flex-1">
        <span class="text-headline line-clamp-4 {closed ? 'text-on-surface-variant' : 'text-on-surface'}"
            >{service.title}</span
        >
        {#if closed}
            <span class="mt-1 block text-caption font-bold text-on-surface-variant">{badge}</span>
        {/if}
    </span>

    <span
        class="relative ms-2 shrink-0 transition-transform duration-[var(--duration-base)] group-active:-translate-x-1.5 {closed
            ? 'text-on-surface-muted'
            : 'text-primary'}"
        aria-hidden="true"
    >
        <AppIcon name="arrow-left" size={18} />
    </span>
</button>

<style>
    .card {
        --w: 160px;
        --emblem: 72px;
        padding-inline-start: calc(var(--w) * 0.8);
    }
    .card.bends-out {
        padding-inline-start: calc(var(--w) * 0.94);
    }
    .water {
        position: absolute;
        right: 0;
        top: 0;
        width: var(--w);
        height: 100%;
    }
    .fill {
        fill: color-mix(in srgb, var(--color-primary-container) 72%, var(--color-surface-container));
    }
    .is-closed .fill {
        fill: var(--color-surface-container-high);
    }
    .current {
        stroke: var(--color-primary);
        stroke-width: 1.25;
        stroke-linecap: round;
        stroke-dasharray: 26 34;
        opacity: 0.2;
        animation: drift calc(9s + var(--i) * 2s) linear infinite;
    }
    .shore {
        clip-path: inset(0 -8px 100% -8px);
        transition: clip-path 1100ms var(--ease-standard) 100ms;
    }
    .is-seen .shore {
        clip-path: inset(0 -8px 0 -8px);
    }
    .thread {
        stroke: var(--color-secondary);
        stroke-width: 1.75;
    }
    .float {
        position: absolute;
        top: 50%;
        right: calc(var(--w) * 0.31);
        display: grid;
        place-items: center;
        width: var(--emblem);
        height: var(--emblem);
        margin: calc(var(--emblem) / -2) calc(var(--emblem) / -2) 0 0;
        border-radius: 50%;
        background: var(--color-surface-container);
        box-shadow: 0 6px 18px color-mix(in srgb, var(--color-primary) 16%, transparent);
        opacity: 0;
        transform: translateY(14px);
        transition:
            opacity 600ms var(--ease-standard) 180ms,
            transform 900ms var(--ease-decelerate) 180ms;
    }
    /* The emblem leans into its bend. */
    .float.is-out {
        right: calc(var(--w) * 0.4);
    }
    .is-seen .float {
        opacity: 1;
        transform: none;
    }
    .card:active .float {
        transform: scale(1.06);
        transition: transform var(--duration-base) var(--ease-decelerate);
    }
    .is-closed .float {
        box-shadow: none;
    }
    .is-closed .float > :global(*) {
        filter: grayscale(1);
        opacity: 0.45;
    }
    @keyframes drift {
        to {
            stroke-dashoffset: -120;
        }
    }
    @media (max-width: 340px) {
        .card {
            --w: 116px;
            --emblem: 56px;
            padding-inline-end: 12px;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .current {
            animation: none;
        }
        .shore,
        .float,
        .card:active .float {
            transition: none;
        }
    }
</style>
