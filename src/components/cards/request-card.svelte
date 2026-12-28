<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import { isClosed, STATUS_DEFINITIONS } from "@/config/status.config";
    import { formatArabicDate, formatArabicNumber } from "@/utils/format.util";
    import type { RequestSummary } from "@/types/requests";

    /*
     * Request card in frosted glass. Behind the glass, two soft lights drift very
     * slowly at the reading side: the ministry's teal and a touch of gold; the far
     * side stays clear. On the glass, the card
     * answers two questions at a glance:
     *   1. Which request?  Emblem in a gold ring, the service name and date.
     *   2. Where is it?    A glass status chip with a breathing dot, "stage 2 of 3",
     *                      and a road with one stop per stage, as on the home page.
     * Arrival: the road is drawn up to the current stop, which pulses softly.
     */
    interface Props {
        request: RequestSummary;
        onClick: (id: string) => void;
    }
    const { request, onClick }: Props = $props();

    const status = $derived(STATUS_DEFINITIONS[request.status]);
    const total = $derived(request.stages.length);
    const currentIndex = $derived(request.stages.findIndex((s) => s.state === "current"));
    const shownIndex = $derived(currentIndex >= 0 ? currentIndex : total - 1);
    const finished = $derived(isClosed(request.status));

    let seen = $state(false);
    /** On screen right now: the endless motions rest while the card is scrolled away. */
    let near = $state(false);
    function watch(node: Element) {
        if (typeof IntersectionObserver === "undefined") {
            seen = true;
            near = true;
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                near = entry.isIntersecting;
                if (entry.intersectionRatio >= 0.3) seen = true;
            },
            { threshold: [0, 0.3] },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<button
    type="button"
    use:watch
    onclick={() => onClick(request.id)}
    class="card group relative block w-full overflow-hidden text-start {seen ? 'is-seen' : ''} {near
        ? ''
        : 'is-away'} {finished ? 'is-finished' : ''}"
    style="--tone: var(--color-{status.token}); --tone-soft: var(--color-{status.token}-container)"
>
    <!-- Lights behind the glass -->
    <span class="lights" aria-hidden="true">
        <span class="light b"></span>
        <span class="light c"></span>
    </span>

    <span class="glass relative block p-4">
        <!-- 1. Which request -->
        <span class="flex items-start gap-3">
            <span class="ring" aria-hidden="true">
                <IconFrame
                    icon={request.serviceIcon}
                    logo={request.serviceLogo}
                    size="sm"
                    transitionName="request-icon-{request.id}"
                />
            </span>
            <span class="min-w-0 flex-1">
                <span class="block text-[15px] leading-[23px] font-bold text-on-surface line-clamp-2"
                    >{request.serviceTitle}</span
                >
                <span class="mt-0.5 block text-caption text-on-surface-variant"
                    >{formatArabicDate(request.submittedAt)}</span
                >
            </span>
        </span>

        <!-- 2. Where is it -->
        <span class="mt-4 flex items-center justify-between gap-3">
            <span class="chip">
                <span class="beacon" aria-hidden="true"></span>
                {status.label}
            </span>
            <span class="text-caption font-bold text-on-surface tabular-nums">
                المرحلة {formatArabicNumber(shownIndex + 1)} من {formatArabicNumber(total)}
            </span>
        </span>

        <!-- The road: one stop per stage (same as the active requests on home) -->
        <span class="relative mt-4 block h-4" aria-hidden="true">
            <span class="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 rounded-pill bg-surface-container-high"
            ></span>
            <span
                class="road absolute start-2 top-1/2 h-0.5 -translate-y-1/2 rounded-pill bg-primary"
                style="width: calc((100% - 1rem) * {total > 1 ? shownIndex / (total - 1) : 0})"
            ></span>
            <span class="absolute inset-0 flex items-center justify-between">
                {#each request.stages as stage, s (stage.key)}
                    {#if stage.key === "cancelled"}
                        <span class="grid h-4 w-4 place-items-center rounded-full bg-danger text-on-primary">
                            <AppIcon name="x" size={10} weight="bold" />
                        </span>
                    {:else if stage.state === "done"}
                        <span class="grid h-4 w-4 place-items-center rounded-full bg-primary text-on-primary">
                            <AppIcon name="check" size={10} weight="bold" />
                        </span>
                    {:else if s === shownIndex}
                        <span class="relative grid h-4 w-4 place-items-center">
                            {#if !finished}<span class="pulse absolute inset-0 rounded-full bg-primary"></span>{/if}
                            <span class="relative h-4 w-4 rounded-full border-[3px] border-surface-container bg-primary"
                            ></span>
                        </span>
                    {:else}
                        <span class="h-3 w-3 rounded-full border-2 border-outline-variant bg-surface-container"></span>
                    {/if}
                {/each}
            </span>
        </span>
    </span>
</button>

<style>
    .card {
        border-radius: 24px;
        background: var(--color-surface-container);
        transition: transform var(--duration-fast) var(--ease-standard);
    }
    .card:active {
        transform: scale(0.985);
    }
    /* Glass edge: a hairline that is bright where the light falls (the top
       reading corner) and fades to a faint teal along the far, lower side. */
    .card::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
        padding: 1.25px;
        border-radius: inherit;
        background: linear-gradient(
            215deg,
            rgb(255 255 255 / 1) 0%,
            color-mix(in srgb, var(--color-primary) 14%, rgb(255 255 255 / 0.6)) 45%,
            color-mix(in srgb, var(--color-primary) 22%, transparent) 100%
        );
        -webkit-mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
        mask-composite: exclude;
        pointer-events: none;
    }

    /* ---------- Lights ---------- */
    .lights {
        position: absolute;
        inset: 0;
        pointer-events: none;
    }
    .light {
        position: absolute;
        border-radius: 50%;
        filter: blur(28px);
        opacity: 0.75;
    }
    .light.b {
        width: 190px;
        height: 150px;
        bottom: -80px;
        inset-inline-start: -50px;
        background: color-mix(in srgb, var(--color-primary) 35%, transparent);
        animation: drift-b 19s ease-in-out infinite alternate;
    }
    .light.c {
        width: 110px;
        height: 110px;
        top: 30%;
        inset-inline-start: 38%;
        background: color-mix(in srgb, var(--color-secondary) 35%, transparent);
        animation: drift-c 22s ease-in-out infinite alternate;
    }

    /* ---------- Glass ---------- */
    .glass {
        border-radius: inherit;
        background: rgb(255 255 255 / 0.62);
        /* A fine gloss along the top edge. */
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.95);
        -webkit-backdrop-filter: blur(18px) saturate(1.4);
        backdrop-filter: blur(18px) saturate(1.4);
    }
    /* Emblem ring: a thin gold-to-teal hairline a breath away from the disc,
       its light turning slowly round it (as on the home active requests). */
    .ring {
        position: relative;
        display: grid;
        flex-shrink: 0;
        padding: 3px;
        border-radius: 999px;
    }
    .ring::before {
        content: "";
        position: absolute;
        inset: 0;
        padding: 1.5px;
        border-radius: inherit;
        background: conic-gradient(
            from 200deg,
            var(--color-secondary),
            color-mix(in srgb, var(--color-secondary) 15%, transparent) 30%,
            color-mix(in srgb, var(--color-primary) 45%, transparent) 55%,
            color-mix(in srgb, var(--color-secondary) 15%, transparent) 80%,
            var(--color-secondary)
        );
        -webkit-mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
        mask-composite: exclude;
        animation: ring-turn 14s linear infinite;
    }
    @keyframes ring-turn {
        to {
            transform: rotate(360deg);
        }
    }

    /* ---------- Status ---------- */
    .chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 12px;
        border-radius: 99px;
        background: rgb(255 255 255 / 0.7);
        border: 1px solid rgb(255 255 255 / 0.95);
        color: color-mix(in srgb, var(--tone) 85%, black);
        font-size: 12px;
        font-weight: 700;
        line-height: 20px;
    }
    .beacon {
        position: relative;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--tone);
    }
    .beacon::after {
        content: "";
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        background: var(--tone);
        opacity: 0.3;
        animation: breathe 2.6s ease-in-out infinite;
    }
    .is-finished .beacon::after {
        animation: none;
        opacity: 0;
    }

    /* ---------- The road ---------- */
    .road {
        transform-origin: right;
        transform: translateY(-50%) scaleX(0);
        transition: transform var(--duration-hero) var(--ease-decelerate) 200ms;
    }
    .is-seen .road {
        transform: translateY(-50%) scaleX(1);
    }
    .pulse {
        animation: pulse 1.8s var(--ease-standard) infinite;
    }

    @keyframes drift-b {
        to {
            transform: translate(36px, -18px) scale(1.08);
        }
    }
    @keyframes drift-c {
        to {
            transform: translate(30px, 18px) scale(0.9);
        }
    }
    @keyframes pulse {
        0% {
            transform: scale(1);
            opacity: 0.45;
        }
        100% {
            transform: scale(2.2);
            opacity: 0;
        }
    }
    @keyframes breathe {
        50% {
            transform: scale(1.7);
            opacity: 0;
        }
    }
    @keyframes run {
        to {
            transform: translateX(-100%);
        }
    }
    .is-away .light,
    .is-away .ring::before,
    .is-away .beacon::after,
    .is-away .pulse {
        animation-play-state: paused;
    }
    @media (prefers-reduced-motion: reduce) {
        .card,
        .road {
            transition: none;
        }
        .ring::before,
        .light,
        .beacon::after,
        .pulse {
            animation: none;
        }
    }
</style>
