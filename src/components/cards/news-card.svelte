<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import { formatArabicDate, formatArabicDay, formatArabicMonth } from "@/utils/format.util";
    import type { NewsItem } from "@/types/content";

    /*
     * News card, editorial. The photo sits in a soft square inside a thin gold
     * frame; beside it: the date in gold behind a short rule, the headline, and a
     * quiet "read" link with the arrow-and-dash of the service pills.
     * Arrival: the photo opens from its centre as it settles from a slow zoom, the
     * gold frame is drawn once round it and the words follow line by line; then
     * the photo keeps a very slow drift. Pressing leans it in and stretches the dash.
     */
    interface Props {
        item: NewsItem;
        index?: number;
        onClick: (id: string) => void;
    }
    const { item, index = 0, onClick }: Props = $props();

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
    onclick={() => onClick(item.id)}
    aria-label="{item.title}، {formatArabicDate(item.date)}"
    class="card group flex w-full items-center gap-4 p-3 text-start {seen ? 'is-seen' : ''}"
>
    <!-- The photo, a soft square in a gold frame -->
    <span class="arch-box relative shrink-0" aria-hidden="true">
        <span class="window absolute overflow-hidden bg-primary-container">
            {#if item.image}
                <img
                    src={item.image}
                    alt=""
                    loading={index === 0 ? "eager" : "lazy"}
                    draggable="false"
                    class="photo absolute inset-0 h-full w-full object-cover"
                    style="view-transition-name: news-photo-{item.id}"
                />
            {:else}
                <LatticePattern tile={28} class="absolute inset-0 h-full w-full text-primary/10" />
                <span class="absolute inset-0 grid place-items-center">
                    <IconFrame icon={item.icon} size="sm" class="bg-surface-container" />
                </span>
            {/if}
        </span>
        <svg viewBox="0 0 116 116" class="frame" fill="none"
            ><rect class="trace" x="0.75" y="0.75" width="114.5" height="114.5" rx="22" pathLength="1" /></svg
        >
    </span>

    <!-- Words -->
    <span class="flex min-w-0 flex-1 flex-col self-stretch py-1" aria-hidden="true">
        <span class="line flex items-center gap-2" style="--d: 0; view-transition-name: news-date-{item.id}">
            <span class="h-px w-4 bg-secondary"></span>
            <span class="text-[12px] leading-[18px] font-bold text-secondary"
                >{formatArabicDay(item.date)} {formatArabicMonth(item.date)}</span
            >
        </span>
        <span
            class="line mt-2 text-[15px] leading-[24px] font-bold text-on-surface line-clamp-3"
            style="--d: 1; view-transition-name: news-title-{item.id}">{item.title}</span
        >
        <span class="line go mt-auto pt-3" style="--d: 2">
            <span class="text-[13px] font-bold">اقرأ الخبر</span>
            <span class="dash"></span>
            <AppIcon name="arrow-left" size={15} weight="bold" />
        </span>
    </span>
</button>

<style>
    .card {
        border-radius: 24px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        overflow: hidden;
        transition:
            transform var(--duration-fast) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard);
    }
    .card:active {
        transform: scale(0.985);
        border-color: color-mix(in srgb, var(--color-primary) 30%, var(--color-outline-variant));
    }

    /* ---------- The arch ---------- */
    .arch-box {
        width: 116px;
        height: 116px;
    }
    /* The photo sits 5px inside the gold frame and opens from its centre. */
    .window {
        inset: 5px;
        border-radius: 18px;
        clip-path: inset(50% 50% 50% 50% round 18px);
        transition: clip-path 900ms var(--ease-decelerate) 60ms;
    }
    .is-seen .window {
        clip-path: inset(0 0 0 0 round 18px);
    }
    .photo {
        transform: scale(1.15);
        transition: transform 1600ms var(--ease-decelerate) 60ms;
    }
    .is-seen .photo {
        transform: none;
        animation: drift 14s ease-in-out 1.8s infinite alternate;
    }
    .card:active .photo {
        animation-play-state: paused;
        transform: scale(1.06);
        transition-duration: 500ms;
        transition-delay: 0ms;
    }
    .frame {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
    }
    /* The gold frame is drawn once round the photo. */
    .trace {
        stroke: color-mix(in srgb, var(--color-secondary) 80%, transparent);
        stroke-width: 1.5;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        transition: stroke-dashoffset 900ms var(--ease-standard) 380ms;
    }
    .is-seen .trace {
        stroke-dashoffset: 0;
    }

    /* ---------- Words ---------- */
    .line {
        opacity: 0;
        transform: translateY(8px);
        transition:
            opacity 500ms var(--ease-standard) calc(300ms + var(--d) * 110ms),
            transform 600ms var(--ease-decelerate) calc(300ms + var(--d) * 110ms);
    }
    .is-seen .line {
        opacity: 1;
        transform: none;
    }

    @keyframes drift {
        to {
            transform: scale(1.08) translate(-3%, 2%);
        }
    }
    @media (max-width: 340px) {
        .arch-box {
            width: 100px;
            height: 100px;
        }
        .card {
            min-height: 0;
            gap: 12px;
        }
    }
    /* ---------- Read link ---------- */
    .go {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--color-primary);
    }
    .dash {
        width: 12px;
        height: 2px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--color-primary) 35%, transparent);
        transition: width var(--duration-base) var(--ease-decelerate);
    }
    .card:active .dash {
        width: 22px;
    }

    @media (prefers-reduced-motion: reduce) {
        .photo {
            transition: none;
            animation: none !important;
        }
        .card,
        .window,
        .trace,
        .line,
        .dash {
            transition: none;
        }
    }
</style>
