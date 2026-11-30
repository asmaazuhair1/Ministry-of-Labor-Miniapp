<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import IconFrame from "@/components/ui/icon-frame.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import { formatArabicDate, formatArabicDay, formatArabicMonth } from "@/utils/format.util";
    import type { NewsItem } from "@/types/content";

    /*
     * News card. The photo ends in a soft shoreline instead of a straight cut, with a
     * gold thread that draws itself along it as the card scrolls into view; the photo
     * settles at the same moment. Beneath: the date as quiet typography on the right,
     * and the headline. The shoreline mirrors from one card to the next.
     */
    interface Props {
        item: NewsItem;
        index?: number;
        onClick: (id: string) => void;
    }
    const { item, index = 0, onClick }: Props = $props();

    // One shoreline, in a 400×48 box.
    const SHORE = "M0 18 C70 2 130 4 205 24 S330 46 400 26";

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
    onclick={() => onClick(item.id)}
    aria-label="{item.title}، {formatArabicDate(item.date)}"
    class="pressable group w-full overflow-hidden rounded-card bg-surface-container text-start shadow-e1 active:shadow-none {seen
        ? 'is-seen'
        : ''}"
>
    <!-- Photo, ending in a shoreline -->
    <span class="relative block h-56 overflow-hidden bg-primary-container" aria-hidden="true">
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
            <LatticePattern tile={32} class="absolute inset-0 w-full h-full text-primary/10" />
            <span class="absolute inset-0 grid place-items-center pb-8">
                <IconFrame icon={item.icon} size="lg" class="bg-surface-container" />
            </span>
        {/if}
        <svg
            class="absolute inset-x-0 -bottom-px h-12 w-full"
            viewBox="0 0 400 48"
            preserveAspectRatio="none"
            fill="none"
            style:transform={index % 2 ? "scaleX(-1)" : undefined}
        >
            <path d="{SHORE} V48 H0 Z" fill="var(--color-surface-container)" />
            <g class="thread" class:from-left={index % 2 === 1}>
                <path
                    d={SHORE}
                    stroke="var(--color-secondary)"
                    stroke-width="2"
                    stroke-linecap="round"
                    vector-effect="non-scaling-stroke"
                />
            </g>
        </svg>
    </span>

    <!-- Date + headline -->
    <span class="flex items-center gap-4 px-5 pt-1.5 pb-5" aria-hidden="true">
        <span
            class="grid w-14 shrink-0 justify-items-center text-center"
            style="view-transition-name: news-date-{item.id}"
        >
            <span class="text-display leading-none text-secondary tabular-nums">{formatArabicDay(item.date)}</span>
            <span class="mt-1.5 text-caption text-on-surface-variant">{formatArabicMonth(item.date)}</span>
        </span>
        <span class="w-px self-stretch bg-outline-variant"></span>
        <span class="min-w-0 flex-1 text-headline text-on-surface" style="view-transition-name: news-title-{item.id}"
            >{item.title}</span
        >
        <span
            class="shrink-0 text-primary transition-transform duration-[var(--duration-base)] group-active:-translate-x-1"
        >
            <AppIcon name="arrow-left" size={18} />
        </span>
    </span>
</button>

<style>
    .photo {
        transform: scale(1.08);
        transition: transform 1600ms var(--ease-decelerate);
    }
    .is-seen .photo {
        transform: none;
    }
    /* The thread is wiped on, always in reading direction. */
    .thread {
        clip-path: inset(-8px 0 -8px 100%);
        transition: clip-path 1400ms var(--ease-standard) 200ms;
    }
    .thread.from-left {
        clip-path: inset(-8px 100% -8px 0);
    }
    .is-seen .thread {
        clip-path: inset(-8px 0 -8px 0);
    }
    @media (prefers-reduced-motion: reduce) {
        .photo,
        .thread {
            transition: none;
        }
    }
</style>
