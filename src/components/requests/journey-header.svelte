<script lang="ts">
    import { Tween } from "svelte/motion";
    import { fly } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import { formatArabicDate } from "@/utils/format.util";
    import { duration, easing, pop, reducedMotion, rise } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";
    import type { RequestSummary } from "@/types/requests";

    /*
     * "Path" header of a request. Its stages are points on one thread that climbs
     * from the right toward a doorway — the final result. The thread lights up to
     * where the request is now, marked by a small gold sun; the ground beneath is
     * softly lit. One stage is spelled out at a time (the current one first); tap
     * a point to read another.
     */
    interface Props {
        request: RequestSummary;
    }
    const { request }: Props = $props();

    const total = $derived(request.stages.length);
    /** Ended without a result: the doorway carries a cross instead of a tick. */
    const rejected = $derived(request.status === "rejected" || request.status === "cancelled");
    const currentIndex = $derived.by(() => {
        const c = request.stages.findIndex((s) => s.state === "current");
        if (c >= 0) return c;
        return Math.max(request.stages.filter((s) => s.state === "done").length - 1, 0);
    });

    let picked = $state<number | null>(null);
    // A cancelled request has fewer stages, so an earlier pick may no longer exist.
    const shown = $derived(picked !== null && picked < total ? picked : currentIndex);
    const stage = $derived(request.stages[shown]);
    /** Said beside the stage; the current one needs no words, its gold sun says it. */
    const stateText = $derived(
        stage.state === "current"
            ? ""
            : stage.state === "upcoming"
              ? "لم تبدأ بعد"
              : stage.date
                ? formatArabicDate(stage.date)
                : "مكتملة",
    );

    // ---- Geometry: a smooth climb, right → left.
    const H = 96;
    const SIDE = 34;
    let width = $state(0);
    const frac = (i: number) => (total > 1 ? i / (total - 1) : 1);
    const xOf = (f: number) => width - SIDE - f * (width - SIDE * 2);
    const yOf = (f: number) => {
        const t = Math.min(Math.max(f, 0), 1);
        return 70 - 46 * t * t * (3 - 2 * t);
    };
    const line = $derived.by(() => {
        if (!width) return "";
        const pts: string[] = [];
        for (let k = 0; k <= 48; k++) {
            const x = width - (k / 48) * width;
            const f = (width - SIDE - x) / (width - SIDE * 2);
            pts.push(`${k ? "L" : "M"}${x.toFixed(1)} ${yOf(f).toFixed(2)}`);
        }
        return pts.join(" ");
    });

    const p = new Tween(0, { duration: 1300, easing: easing("decelerate") });
    $effect(() => {
        p.set(frac(currentIndex), reducedMotion() ? { duration: 0 } : { delay: 250, duration: 1300 });
    });

    function pick(i: number) {
        if (i === shown) return;
        haptic("light");
        picked = i;
    }

    // Reference copy feedback.
    let copied = $state(false);
    async function copyReference() {
        try {
            await navigator.clipboard?.writeText(request.reference);
            haptic("light");
            copied = true;
            setTimeout(() => (copied = false), 1600);
        } catch {
            // Clipboard unavailable — silently ignore.
        }
    }

    const STATE_WORD = { done: "مكتملة", current: "جارية الآن", upcoming: "لم تبدأ بعد" } as const;
</script>

<header class="overflow-hidden rounded-card bg-surface-container shadow-e1" in:rise>
    <div class="flex items-center gap-3.5 px-5 pt-5">
        <IconFrame
            icon={request.serviceIcon}
            logo={request.serviceLogo}
            size="md"
            transitionName="request-icon-{request.id}"
        />
        <div class="min-w-0 flex-1">
            <h1 class="text-title-2 text-on-surface">{request.serviceTitle}</h1>
            <p class="mt-0.5 text-caption text-on-surface-variant">قُدّم في {formatArabicDate(request.submittedAt)}</p>
            <button
                type="button"
                onclick={copyReference}
                aria-label="نسخ الرقم المرجعي {request.reference}"
                class="pressable -my-1 inline-flex min-h-9 items-center gap-1.5 text-label tracking-wide text-on-surface-variant"
            >
                <span dir="ltr">{request.reference}</span>
                {#if copied}
                    <span class="inline-flex text-success" in:pop><AppIcon name="check" size={14} weight="bold" /></span
                    >
                {:else}
                    <AppIcon name="files" size={14} class="text-on-surface-muted" />
                {/if}
            </button>
        </div>
    </div>

    <!-- The path -->
    <div class="relative mt-1" style="height:{H}px" bind:clientWidth={width}>
        {#if width}
            <svg class="absolute inset-0" {width} height={H} fill="none" aria-hidden="true">
                <path d="{line} L0 {H} L{width} {H} Z" class="ground" />
                <path d={line} stroke="var(--color-outline)" stroke-width="1.25" stroke-dasharray="2 5" />
            </svg>
            <svg
                class="absolute inset-0"
                {width}
                height={H}
                fill="none"
                aria-hidden="true"
                style="clip-path: inset(0 0 0 {xOf(p.current)}px)"
            >
                <path d={line} stroke="var(--color-primary)" stroke-width="2" />
            </svg>

            <ol aria-label="مراحل المعاملة">
                {#each request.stages as s, i (s.key)}
                    {@const last = i === total - 1}
                    <li
                        class="absolute"
                        style="left:{xOf(frac(i))}px; top:{yOf(frac(i))}px"
                        aria-current={s.state === "current" ? "step" : undefined}
                    >
                        <button
                            type="button"
                            class="point"
                            onclick={() => pick(i)}
                            aria-pressed={shown === i}
                            aria-label="المرحلة {i + 1}: {s.title}، {STATE_WORD[s.state]}"
                        >
                            {#if s.state === "current"}
                                <span class="halo" aria-hidden="true"></span>
                            {/if}
                            <span
                                class="mark {s.state} {last ? 'door' : ''} {last && rejected
                                    ? 'is-rejected'
                                    : ''} {shown === i ? 'is-shown' : ''}"
                            >
                                {#if s.state === "done"}
                                    <AppIcon name={last && rejected ? "x" : "check"} size={12} weight="bold" />
                                {/if}
                            </span>
                        </button>
                    </li>
                {/each}
            </ol>
        {/if}
    </div>

    <!-- One stage, spelled out -->
    <div class="ground-flat grid px-5 pb-5" aria-live="polite">
        {#key shown}
            <div
                class="col-start-1 row-start-1 flex items-end justify-between gap-4"
                in:fly={{ y: 8, duration: reducedMotion() ? 0 : duration("slow"), easing: easing("decelerate") }}
            >
                <div class="min-w-0">
                    <p class="text-caption text-on-surface-variant tabular-nums">المرحلة {shown + 1} من {total}</p>
                    <p class="mt-0.5 text-headline text-on-surface">{stage.title}</p>
                </div>
                {#if stateText}
                    <p
                        class="shrink-0 text-label {stage.state === 'done'
                            ? shown === total - 1 && rejected
                                ? 'text-danger'
                                : 'text-primary'
                            : 'text-on-surface-muted'}"
                    >
                        {stateText}
                    </p>
                {/if}
            </div>
        {/key}
    </div>
</header>

<style>
    .ground {
        fill: color-mix(in srgb, var(--color-primary-container) 38%, var(--color-surface-container));
    }
    .ground-flat {
        background: color-mix(in srgb, var(--color-primary-container) 38%, var(--color-surface-container));
    }
    .point {
        position: absolute;
        left: 0;
        top: 0;
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        transform: translate(-50%, -50%);
    }
    .halo {
        position: absolute;
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: radial-gradient(
            circle,
            color-mix(in srgb, var(--color-secondary) 34%, transparent),
            transparent 66%
        );
        animation: glow 5s ease-in-out infinite;
    }
    .mark {
        position: relative;
        display: grid;
        place-items: center;
        border-radius: 50%;
        box-shadow: 0 0 0 4px var(--color-surface-container);
        transition: scale var(--duration-slow) var(--ease-spring);
    }
    .mark.is-shown {
        scale: 1.15;
    }
    .mark.done {
        width: 20px;
        height: 20px;
        background: var(--color-primary);
        color: var(--color-on-primary);
    }
    .mark.current {
        width: 16px;
        height: 16px;
        background: var(--color-secondary);
    }
    .mark.upcoming {
        width: 12px;
        height: 12px;
        border: 2px solid var(--color-outline);
        background: var(--color-surface-container);
    }
    /* The destination is a small doorway. */
    .mark.door {
        width: 22px;
        height: 28px;
        border-radius: 11px 11px 4px 4px;
    }
    .mark.is-rejected {
        background: var(--color-danger);
    }
    @keyframes glow {
        50% {
            opacity: 0.5;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .halo {
            animation: none;
        }
        .mark {
            transition: none;
        }
    }
</style>
