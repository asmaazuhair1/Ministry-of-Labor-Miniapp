<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import type { ServiceSummary } from "@/types/services";

    /*
     * Service card: a soft-cornered card. The emblem sits in a soft teal disc at the reading
     * edge, hanging just past the pill's rounded end, and a thin gold arc rides over
     * the disc like a horizon.
     * On arrival the disc settles in and the arc is drawn over it; pressing turns
     * the arc a little and nudges the arrow, whose dash stretches.
     * A closed service greys out its disc and arc and says why.
     */
    interface Props {
        service: ServiceSummary;
        /** Position in the list (staggers the arrival). */
        index?: number;
        onClick: (id: string) => void;
    }
    const { service, index = 0, onClick }: Props = $props();

    const closed = $derived(service.availability !== "available");
    const badge = $derived(service.availability === "soon" ? "قريباً" : "منتهية");

    /* Arc over the disc: radius 39 around (42, 42), from just under the left of the
       horizontal, over the top, to just under the right. */
    const ARC = "M3.6 48.9 A39 39 0 1 1 80.4 48.9";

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
    class="card group relative flex min-h-[68px] w-full items-center gap-3 py-3 ps-[98px] pe-5 text-start {seen
        ? 'is-seen'
        : ''} {closed ? 'is-closed' : ''}"
    style="--i: {Math.min(index, 6)}"
>
    <span class="pill" aria-hidden="true"></span>

    <span class="mark" aria-hidden="true">
        <svg viewBox="0 0 84 84" class="arc"><path d={ARC} pathLength="1" /></svg>
        <span class="disc" style="view-transition-name: service-icon-{service.id}">
            {#if service.logo}
                <img src={service.logo} alt="" draggable="false" class="h-[48px] w-[48px] rounded-full object-cover" />
            {:else}
                <AppIcon name={service.icon} size={24} weight="fill" class="text-primary" />
            {/if}
        </span>
    </span>

    <span class="relative min-w-0 flex-1">
        <span
            class="block text-[14px] leading-[22px] font-bold line-clamp-2 {closed
                ? 'text-on-surface-variant'
                : 'text-on-surface'}">{service.title}</span
        >
        {#if closed}
            <span class="badge mt-1">{badge}</span>
        {/if}
    </span>

    {#if !closed}
        <span class="go" aria-hidden="true">
            <span class="dash"></span>
            <AppIcon name="arrow-left" size={16} weight="bold" />
        </span>
    {/if}
</button>

<style>
    .card {
        transition: transform var(--duration-fast) var(--ease-standard);
    }
    .card:active {
        transform: scale(0.985);
    }

    /* The pill starts just inside the disc, so the disc hangs past its end. */
    .pill {
        position: absolute;
        inset-block: 0;
        inset-inline-start: 34px;
        inset-inline-end: 0;
        border-radius: 12px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition: border-color var(--duration-base) var(--ease-standard);
    }
    .card:active .pill {
        border-color: color-mix(in srgb, var(--color-primary) 30%, var(--color-outline-variant));
    }
    .is-closed .pill {
        background: color-mix(in srgb, var(--color-surface-container-high) 55%, var(--color-surface-container));
    }

    /* ---------- Disc + arc ---------- */
    .mark {
        position: absolute;
        top: 50%;
        inset-inline-start: 0;
        width: 84px;
        height: 84px;
        margin-top: -42px;
        display: grid;
        place-items: center;
    }
    .arc {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
        transition: transform 600ms var(--ease-decelerate);
    }
    .arc path {
        fill: none;
        stroke: color-mix(in srgb, var(--color-secondary) 70%, transparent);
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        transition: stroke-dashoffset 800ms var(--ease-decelerate) calc(200ms + var(--i) * 90ms);
    }
    .is-seen .arc path {
        stroke-dashoffset: 0;
    }
    .is-closed .arc path {
        stroke: var(--color-outline-variant);
    }
    .card:active .arc {
        transform: rotate(-12deg);
    }
    .disc {
        position: relative;
        display: grid;
        place-items: center;
        width: 62px;
        height: 62px;
        border-radius: 50%;
        background: var(--color-primary-container);
        opacity: 0;
        transform: scale(0.8);
        transition:
            opacity 500ms var(--ease-standard) calc(var(--i) * 90ms),
            transform 700ms var(--ease-spring) calc(var(--i) * 90ms);
    }
    .is-seen .disc {
        opacity: 1;
        transform: none;
    }
    .is-closed .disc {
        background: var(--color-surface-container-high);
        filter: grayscale(1);
    }
    .is-closed .disc img {
        opacity: 0.6;
    }

    /* ---------- Text + arrow ---------- */
    .badge {
        display: inline-block;
        padding: 0 10px;
        border-radius: 99px;
        font-size: 12px;
        font-weight: 700;
        line-height: 20px;
        background: var(--color-surface-container-high);
        color: var(--color-on-surface-variant);
    }

    /* ---------- Arrow with a dash on its right ---------- */
    .go {
        position: relative;
        display: flex;
        flex-shrink: 0;
        align-items: center;
        gap: 4px;
        color: var(--color-primary);
        transition: transform var(--duration-base) var(--ease-decelerate);
    }
    .dash {
        width: 10px;
        height: 2px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--color-primary) 30%, transparent);
        transition: width var(--duration-base) var(--ease-decelerate);
    }
    .card:active .go {
        transform: translateX(-3px);
    }
    .card:active .dash {
        width: 16px;
    }

    @media (prefers-reduced-motion: reduce) {
        .card,
        .pill,
        .arc,
        .arc path,
        .disc,
        .go,
        .dash {
            transition: none;
        }
    }
</style>
