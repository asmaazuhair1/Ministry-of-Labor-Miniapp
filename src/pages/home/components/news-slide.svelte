<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import { formatArabicDay, formatArabicMonth } from "@/utils/format.util";
    import type { NewsItem } from "@/types/content";

    /*
     * Home news slide, like a print in a passe-partout. The photo sits in a soft
     * window with a thin white frame inset on it. Below: the date in gold behind
     * a short rule, the headline and a quiet "read" link with the arrow and dash.
     * Arrival: the window opens from its centre as the photo settles from a slow
     * zoom, the inner frame fades in and the words follow line by line. The photo
     * then keeps a very slow drift. Pressing leans the photo in and stretches the dash.
     */
    interface Props {
        item: NewsItem;
        onClick: (id: string) => void;
    }
    const { item, onClick }: Props = $props();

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
    aria-label={item.title}
    class="card flex h-full w-full flex-col p-2 text-start {seen ? 'is-seen' : ''}"
>
    <span class="window" aria-hidden="true">
        {#if item.image}
            <img
                src={item.image}
                alt=""
                loading="lazy"
                draggable="false"
                class="photo"
                style="view-transition-name: news-photo-{item.id}"
            />
        {:else}
            <LatticePattern tile={32} class="absolute inset-0 h-full w-full text-primary/10" />
        {/if}
        <span class="frame"></span>
    </span>

    <span class="flex flex-1 flex-col px-2 pt-3 pb-1.5" aria-hidden="true">
        <span class="line" style="--d: 0">
            <span class="flex items-center gap-2 text-[12px] leading-[18px] font-bold text-secondary">
                <span class="rule"></span>{formatArabicDay(item.date)}
                {formatArabicMonth(item.date)}
            </span>
        </span>
        <span
            class="line mt-1.5 text-[15px] leading-[24px] font-bold text-on-surface line-clamp-2"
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
        position: relative;
        border-radius: var(--radius-card);
        background: var(--color-surface-container);
        border: 1px solid var(--color-outline-variant);
        transition: transform var(--duration-fast) var(--ease-standard);
    }
    .card:active {
        transform: scale(0.98);
    }

    /* ---------- Photo window ---------- */
    .window {
        position: relative;
        display: block;
        height: 148px;
        overflow: hidden;
        border-radius: 8px;
        background: var(--color-primary-container);
        clip-path: inset(50% 0 50% 0 round 8px);
        transition: clip-path 900ms var(--ease-decelerate);
    }
    .is-seen .window {
        clip-path: inset(0 0 0 0 round 8px);
    }
    .photo {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transform: scale(1.15);
        transition: transform 1400ms var(--ease-decelerate);
    }
    .is-seen .photo {
        transform: none;
        animation: drift 16s ease-in-out 1.4s infinite alternate;
    }
    .card:active .photo {
        animation-play-state: paused;
        transform: scale(1.05);
    }

    /* Thin white passe-partout line on the photo */
    .frame {
        position: absolute;
        inset: 8px;
        border-radius: 6px;
        border: 1px solid rgb(255 255 255 / 0.6);
        opacity: 0;
        transform: scale(1.04);
        transition:
            opacity 700ms var(--ease-decelerate) 500ms,
            transform 900ms var(--ease-decelerate) 500ms;
    }
    .is-seen .frame {
        opacity: 1;
        transform: none;
    }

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
    .rule {
        width: 14px;
        height: 1.5px;
        border-radius: 2px;
        background: var(--color-secondary);
    }

    /* ---------- Words ---------- */
    .line {
        opacity: 0;
        transform: translateY(8px);
        transition:
            opacity 500ms var(--ease-decelerate),
            transform 600ms var(--ease-decelerate);
        transition-delay: calc(550ms + var(--d) * 90ms);
    }
    .is-seen .line {
        opacity: 1;
        transform: none;
    }

    @keyframes drift {
        from {
            transform: none;
        }
        to {
            transform: scale(1.08) translate(-3%, 2%);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .window,
        .photo,
        .frame,
        .line,
        .dash {
            transition: none;
        }
        .is-seen .photo {
            animation: none;
        }
    }
</style>
