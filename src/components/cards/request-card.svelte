<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { STATUS_DEFINITIONS } from "@/config/status.config";
    import { formatArabicDate } from "@/utils/format.util";
    import { pop } from "@/utils/motion";
    import type { RequestSummary } from "@/types/requests";

    /*
     * Request card. The service's emblem wears the request's progress as a halo: one
     * arc per stage, read from the top in reading direction — teal once done, and a
     * small gold sun on the arc the request has reached. The halo draws itself as the
     * card scrolls into view. A finished request closes the circle and earns its mark.
     */
    interface Props {
        request: RequestSummary;
        onClick: (id: string) => void;
    }
    const { request, onClick }: Props = $props();

    const total = $derived(request.stages.length);
    const currentIndex = $derived(request.stages.findIndex((s) => s.state === "current"));
    const shownIndex = $derived(currentIndex >= 0 ? currentIndex : total - 1);
    const stageTitle = $derived(request.stages[shownIndex]?.title ?? "");
    const ending = $derived(
        request.status === "completed" ? "done" : request.status === "rejected" ? "rejected" : null,
    );

    // ---- Halo, in an 88×88 box; angles run from the top toward the left.
    const C = 44;
    const R = 40;
    const GAP = 11;
    const at = (deg: number) => {
        const a = ((-90 - deg) * Math.PI) / 180;
        return { x: +(C + R * Math.cos(a)).toFixed(2), y: +(C + R * Math.sin(a)).toFixed(2) };
    };
    const arc = (from: number, to: number) => {
        const a = at(from);
        const b = at(to);
        return `M${a.x} ${a.y} A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 0 ${b.x} ${b.y}`;
    };
    const arcs = $derived(
        request.stages.map((s, i) => {
            const step = 360 / total;
            const from = i * step + GAP / 2;
            const to = (i + 1) * step - GAP / 2;
            return { state: s.state, key: s.key, full: arc(from, to), half: arc(from, (from + to) / 2) };
        }),
    );
    const sun = $derived(currentIndex >= 0 ? at((currentIndex + 0.5) * (360 / total)) : null);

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
            { threshold: 0.4 },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<button
    type="button"
    use:watch
    onclick={() => onClick(request.id)}
    class="card pressable group relative flex w-full items-center gap-4 overflow-hidden rounded-card p-4 text-start shadow-e1 active:shadow-none {seen
        ? 'is-seen'
        : ''} {ending ?? ''}"
>
    <!-- Emblem and its halo -->
    <span class="relative grid h-[88px] w-[88px] shrink-0 place-items-center" aria-hidden="true">
        <svg class="absolute inset-0 overflow-visible" width="88" height="88" viewBox="0 0 88 88" fill="none">
            {#each arcs as a, i (a.key)}
                <path d={a.full} class="base" />
                {#if a.state !== "upcoming"}
                    <path
                        d={a.state === "done" ? a.full : a.half}
                        pathLength="1"
                        class="lit {a.state} {i === total - 1 ? 'is-last' : ''}"
                        style="--i:{i}"
                    />
                {/if}
            {/each}
            {#if sun}
                <circle class="glow" cx={sun.x} cy={sun.y} r="9" />
                <circle class="sun" cx={sun.x} cy={sun.y} r="4.5" />
            {/if}
        </svg>
        <span
            class="grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-surface-container"
            style="view-transition-name: request-icon-{request.id}"
        >
            {#if request.serviceLogo}
                <img src={request.serviceLogo} alt="" draggable="false" class="h-full w-full object-cover" />
            {:else}
                <AppIcon name={request.serviceIcon} size={28} weight="duotone" class="text-primary" />
            {/if}
        </span>
        {#if ending}
            <span class="mark" in:pop={{ delay: 900 }}>
                <AppIcon name={ending === "done" ? "check" : "x"} size={12} weight="bold" />
            </span>
        {/if}
    </span>

    <span class="min-w-0 flex-1">
        <span class="block text-headline text-on-surface line-clamp-2">{request.serviceTitle}</span>
        <span class="mt-0.5 block text-caption text-on-surface-variant">{formatArabicDate(request.submittedAt)}</span>
        <span class="stage mt-2 flex items-start gap-2 text-label leading-[18px]">
            <span class="gem" aria-hidden="true"></span>
            <span class="min-w-0">{stageTitle}</span>
        </span>
        <span class="sr-only">{STATUS_DEFINITIONS[request.status].label}، المرحلة {shownIndex + 1} من {total}</span>
    </span>

    <span
        class="shrink-0 text-on-surface-muted transition-transform duration-[var(--duration-fast)] group-active:-translate-x-1"
        aria-hidden="true"
    >
        <AppIcon name="caret-left" size={16} />
    </span>
</button>

<style>
    .card {
        --tone: var(--color-secondary);
        background:
            radial-gradient(
                150px 130px at calc(100% - 60px) 50%,
                color-mix(in srgb, var(--color-primary-container) 70%, transparent),
                transparent
            ),
            var(--color-surface-container);
    }
    .card.done {
        --tone: var(--color-primary);
    }
    .card.rejected {
        --tone: var(--color-danger);
    }
    .base,
    .lit {
        stroke-width: 3.5;
        stroke-linecap: round;
    }
    .base {
        stroke: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface-container));
    }
    .lit {
        stroke: var(--color-primary);
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 1.01;
        opacity: 0;
        transition:
            stroke-dashoffset 600ms var(--ease-decelerate) calc(150ms + var(--i) * 220ms),
            opacity 60ms linear calc(150ms + var(--i) * 220ms);
    }
    .lit.current {
        stroke: var(--color-secondary);
    }
    .rejected .lit.is-last {
        stroke: var(--color-danger);
    }
    .is-seen .lit {
        stroke-dashoffset: 0;
        opacity: 1;
    }
    .sun {
        fill: var(--color-secondary);
        stroke: var(--color-surface-container);
        stroke-width: 2;
    }
    .glow {
        fill: var(--color-secondary);
        opacity: 0.22;
        transform-box: fill-box;
        transform-origin: center;
        animation: breathe 4s ease-in-out infinite;
    }
    .sun,
    .glow {
        visibility: hidden;
        transition: visibility 0s linear 800ms;
    }
    .is-seen .sun,
    .is-seen .glow {
        visibility: visible;
    }
    .mark {
        position: absolute;
        left: 4px;
        bottom: 4px;
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--tone);
        color: var(--color-on-primary);
        box-shadow: 0 0 0 3px var(--color-surface-container);
    }
    .stage {
        color: color-mix(in srgb, var(--tone) 82%, black);
    }
    .gem {
        flex-shrink: 0;
        width: 7px;
        height: 7px;
        margin-top: 6px;
        rotate: 45deg;
        border-radius: 1.5px;
        background: var(--tone);
    }
    @keyframes breathe {
        50% {
            transform: scale(1.45);
            opacity: 0.08;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .lit,
        .sun,
        .glow {
            transition: none;
            animation: none;
        }
    }
</style>
