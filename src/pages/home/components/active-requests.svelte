<script lang="ts">
    import { formatArabicNumber } from "@/utils/format.util";
    import AppIcon from "@/components/app-icon.svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import { STATUS_DEFINITIONS, STATUS_TOKEN_TEXT } from "@/config/status.config";
    import { reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import type { RequestSummary } from "@/types/requests";

    /*
     * "Journey" cards for the citizen's open requests — a swipeable row. Each card:
     * the service's emblem, title and a status chip, then the request's road —
     * one stop per stage, joined by a line that fills in the status colour up to the
     * current stop, which pulses softly — and the current stage with "stage x of y"
     * and a percentage. A faint shanasheel lattice rests on the card's far corner.
     */
    interface Props {
        requests: RequestSummary[];
    }
    const { requests }: Props = $props();

    const progressOf = (r: RequestSummary) => {
        const done = r.stages.filter((s) => s.state === "done").length;
        const currentIndex = r.stages.findIndex((s) => s.state === "current");
        const at = currentIndex >= 0 ? currentIndex : Math.max(done - 1, 0);
        return {
            done,
            at,
            total: r.stages.length,
            percent: r.stages.length ? Math.round((done / r.stages.length) * 100) : 0,
            current: r.stages[at]?.title ?? "",
        };
    };
</script>

<div class="-mx-gutter px-gutter flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-px-gutter pb-1">
    {#each requests as request, i (request.id)}
        {@const def = STATUS_DEFINITIONS[request.status]}
        {@const p = progressOf(request)}
        <div
            class="snap-start shrink-0 {requests.length > 1 ? 'w-[86%]' : 'w-full'}"
            in:rise|global={{ delay: reducedMotion() ? 0 : stagger(i) }}
        >
            <button
                type="button"
                onclick={() => go(`/requests/${request.id}`)}
                aria-label="{request.serviceTitle}، {def.label}، {p.percent}%"
                class="glass-card pressable relative flex h-full w-full flex-col overflow-hidden p-4 text-start"
            >
                <!-- Same glass as the cards on «طلباتي»: soft lights under a frosted layer. -->
                <span class="lights" aria-hidden="true">
                    <span class="light b"></span>
                    <span class="light c"></span>
                </span>
                <span class="veil" aria-hidden="true"></span>

                <!-- Service + status -->
                <span class="relative flex items-center gap-3" aria-hidden="true">
                    <span class="ring">
                        <IconFrame
                            icon={request.serviceIcon}
                            logo={request.serviceLogo}
                            size="sm"
                            transitionName="request-icon-{request.id}"
                        />
                    </span>
                    <span class="min-w-0 flex-1">
                        <span class="block text-headline text-on-surface line-clamp-1">{request.serviceTitle}</span>
                    </span>
                    <AppIcon name="caret-left" size={16} class="shrink-0 text-on-surface-muted" />
                </span>

                <!-- The road: one stop per stage -->
                <span class="relative mt-5 block h-4" aria-hidden="true">
                    <span
                        class="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 rounded-pill bg-surface-container-high"
                    ></span>
                    <span
                        class="road absolute start-2 top-1/2 h-0.5 -translate-y-1/2 rounded-pill bg-primary"
                        style="width: calc((100% - 1rem) * {p.total > 1
                            ? p.at / (p.total - 1)
                            : 0}); animation-delay: {reducedMotion() ? 0 : 200 + i * 80}ms"
                    ></span>
                    <span class="absolute inset-0 flex items-center justify-between">
                        {#each request.stages as stage, s (stage.key)}
                            {#if stage.state === "done"}
                                <span class="grid w-4 h-4 place-items-center rounded-full text-on-primary bg-primary">
                                    <AppIcon name="check" size={10} weight="bold" />
                                </span>
                            {:else if s === p.at}
                                <span class="relative grid w-4 h-4 place-items-center">
                                    <span class="pulse absolute inset-0 rounded-full bg-primary"></span>
                                    <span
                                        class="relative w-4 h-4 rounded-full border-[3px] border-surface-container bg-primary"
                                    ></span>
                                </span>
                            {:else}
                                <span class="w-3 h-3 rounded-full border-2 border-outline-variant bg-surface-container"
                                ></span>
                            {/if}
                        {/each}
                    </span>
                </span>

                <!-- Current stage -->
                <span class="relative mt-4 flex items-end justify-between gap-3" aria-hidden="true">
                    <span class="min-w-0">
                        <span class="block text-caption font-bold text-on-surface"
                            >المرحلة {formatArabicNumber(p.at + 1)} من {formatArabicNumber(p.total)}</span
                        >
                        <span class="block truncate text-label {STATUS_TOKEN_TEXT[def.token]}">{p.current}</span>
                    </span>
                    <span class="shrink-0 text-title-2 tabular-nums {STATUS_TOKEN_TEXT[def.token]}"
                        >{p.percent}<span class="text-caption">%</span></span
                    >
                </span>
            </button>
        </div>
    {/each}
</div>

<style>
    /* Emblem ring: a thin gold-to-teal hairline a breath away from the disc,
       its light turning slowly round it. */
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
    /* ---------- Glass, as on the «طلباتي» cards ---------- */
    .glass-card {
        border-radius: 24px;
        background: var(--color-surface-container);
    }
    .glass-card::after {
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
    .veil {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: rgb(255 255 255 / 0.62);
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.95);
        -webkit-backdrop-filter: blur(18px) saturate(1.4);
        backdrop-filter: blur(18px) saturate(1.4);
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
    .road {
        transform-origin: right;
        animation: fill var(--duration-hero) var(--ease-decelerate) both;
    }
    .pulse {
        animation: pulse 1.8s var(--ease-standard) infinite;
    }
    @keyframes fill {
        from {
            transform: translateY(-50%) scaleX(0);
        }
        to {
            transform: translateY(-50%) scaleX(1);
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
    @media (prefers-reduced-motion: reduce) {
        .ring::before,
        .road,
        .pulse,
        .light {
            animation: none;
        }
    }
</style>
