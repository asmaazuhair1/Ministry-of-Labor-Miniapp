<script lang="ts">
    import { location } from "svelte-spa-router";
    import { Spring } from "svelte/motion";
    import AppIcon from "@/components/app-icon.svelte";
    import { appConfig } from "@/config/app.config";
    import { reducedMotion } from "@/utils/motion";
    import { goTab } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";

    /*
     * "Wave" dock — a light floating bar whose own top edge lifts into a soft hill
     * over the active tab, crested with a gold thread and lit from within. Between
     * tabs the hill travels on a spring, flattening as it moves and rising again on
     * arrival, while the icons float up and down to meet it. Instant under reduced
     * motion.
     */
    const items = appConfig.bottomNav;
    const uid = $props.id();

    /** Inner horizontal padding of the tab row (px-3). */
    const INSET = 12;
    /** Corner radius, bar height, and the room above it for the hill. */
    const R = 12;
    const BAR = 70;
    const ROOM = 16;
    const HILL = 14;

    function isActive(path: string, current: string): boolean {
        if (path === "/") return current === "/";
        return current === path || current.startsWith(`${path}/`);
    }

    const activeIndex = $derived(items.findIndex((item) => isActive(item.path, $location)));

    let width = $state(0);
    const slotW = $derived(width ? (width - INSET * 2) / items.length : 0);
    const cx = new Spring(0, { stiffness: 0.09, damping: 0.72 });
    let placed = false;

    $effect(() => {
        if (!slotW || activeIndex < 0) return;
        const slot = document.documentElement.dir === "rtl" ? items.length - 1 - activeIndex : activeIndex;
        cx.set(INSET + (slot + 0.5) * slotW, { instant: !placed || reducedMotion() });
        placed = true;
    });

    // The hill flattens with the distance still to cover and rises on arrival.
    const travel = $derived(slotW ? Math.min(Math.abs(cx.target - cx.current) / slotW, 1) : 0);
    const reach = $derived(Math.max(Math.min(40, cx.current - R, width - cx.current - R), 1));
    const peak = $derived(activeIndex < 0 ? 0 : HILL * Math.min(reach / 36, 1) * (1 - travel * 0.6));

    // Top edge of the bar sits at y = ROOM inside the drawing.
    const crest = $derived.by(() => {
        const c = cx.current;
        const k = reach * 0.5;
        const top = ROOM - peak;
        return (
            `C${c - k} ${ROOM} ${c - k} ${top} ${c} ${top} ` + `C${c + k} ${top} ${c + k} ${ROOM} ${c + reach} ${ROOM}`
        );
    });
    const outline = $derived(
        `M0 ${ROOM + R} a${R} ${R} 0 0 1 ${R} ${-R} H${cx.current - reach} ${crest} H${width - R} ` +
            `a${R} ${R} 0 0 1 ${R} ${R} V${ROOM + BAR - R} a${R} ${R} 0 0 1 ${-R} ${R} H${R} ` +
            `a${R} ${R} 0 0 1 ${-R} ${-R} Z`,
    );

    function navigate(path: string) {
        if ($location === path) return;
        haptic("light");
        goTab(path);
    }
</script>

<!--
    Spacing: side margin = 6px so the dock spans almost edge to edge; bottom margin is
    12px OR the device safe area, whichever is larger — never both stacked.
-->
<div class="fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none [view-transition-name:bottom-nav]">
    <div class="w-full max-w-[480px] px-1.5" style="padding-bottom: max(12px, env(safe-area-inset-bottom))">
        <nav class="pointer-events-auto relative h-[70px]" aria-label="التنقل الرئيسي" bind:clientWidth={width}>
            {#if width}
                <svg
                    class="dock pointer-events-none absolute inset-x-0"
                    style="top: -{ROOM}px"
                    {width}
                    height={ROOM + BAR}
                    fill="none"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient
                            id="{uid}-thread"
                            gradientUnits="userSpaceOnUse"
                            x1={cx.current - reach}
                            x2={cx.current + reach}
                            y1="0"
                            y2="0"
                        >
                            <stop offset="0" stop-color="var(--color-secondary)" stop-opacity="0" />
                            <stop offset="0.3" stop-color="var(--color-secondary)" />
                            <stop offset="0.7" stop-color="var(--color-secondary)" />
                            <stop offset="1" stop-color="var(--color-secondary)" stop-opacity="0" />
                        </linearGradient>
                        <radialGradient
                            id="{uid}-light"
                            gradientUnits="userSpaceOnUse"
                            cx={cx.current}
                            cy={ROOM - 2}
                            r="46"
                        >
                            <stop offset="0" stop-color="var(--color-primary-container)" stop-opacity="0.95" />
                            <stop offset="1" stop-color="var(--color-primary-container)" stop-opacity="0" />
                        </radialGradient>
                    </defs>
                    <path d={outline} fill="var(--color-surface-container)" />
                    {#if activeIndex >= 0}
                        <path d={outline} fill="url(#{uid}-light)" />
                    {/if}
                    <path d={outline} stroke="var(--color-outline-variant)" stroke-width="1" />
                    {#if activeIndex >= 0}
                        <path
                            d="M{cx.current - reach} {ROOM} {crest}"
                            stroke="url(#{uid}-thread)"
                            stroke-width="2"
                            stroke-linecap="round"
                        />
                    {/if}
                </svg>
            {/if}

            <ul class="relative grid h-full px-3" style="grid-template-columns: repeat({items.length}, minmax(0, 1fr))">
                {#each items as item, i (item.path)}
                    {@const active = i === activeIndex}
                    <li>
                        <button
                            type="button"
                            onclick={() => navigate(item.path)}
                            aria-current={active ? "page" : undefined}
                            aria-label={item.label}
                            class="group flex h-full w-full flex-col items-center pt-[11px]"
                        >
                            <span class="icon grid h-[26px] w-[26px] place-items-center {active ? 'is-active' : ''}">
                                <span
                                    class="transition-transform duration-[var(--duration-fast)] group-active:scale-90"
                                >
                                    <AppIcon name={item.icon} size={24} weight={active ? "fill" : "regular"} />
                                </span>
                            </span>
                            <span
                                class="mt-[5px] text-caption leading-4 whitespace-nowrap transition-colors duration-[var(--duration-base)] {active
                                    ? 'font-bold text-primary'
                                    : 'text-on-surface-variant'}"
                                aria-hidden="true">{item.label}</span
                            >
                        </button>
                    </li>
                {/each}
            </ul>
        </nav>
    </div>
</div>

<style>
    .dock {
        filter: drop-shadow(0 8px 20px rgb(17 27 25 / 0.12));
    }
    .icon {
        color: var(--color-on-surface-variant);
        transition:
            transform var(--duration-hero) var(--ease-decelerate),
            color var(--duration-base) var(--ease-standard);
    }
    /* The active icon floats up into the hill. */
    .icon.is-active {
        color: var(--color-primary);
        transform: translateY(-7px) scale(1.08);
    }
    @media (prefers-reduced-motion: reduce) {
        .icon {
            transition: none;
        }
    }
</style>
