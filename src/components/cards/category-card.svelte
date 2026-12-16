<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { arabicCountNoun } from "@/utils/format.util";
    import type { ServiceCategory } from "@/types/services";

    /*
     * Category card, made to stand three in a row. The same language as the
     * service pills: the emblem in a white disc with a thin gold arc riding over
     * it like a horizon, on a quiet wash of the category's tint that fades down the
     * card. On arrival the disc settles and the arc is drawn over it, card after
     * card; pressing turns the arc a little and lifts the disc.
     */
    interface Props {
        category: ServiceCategory;
        /** Total services in the category (read out with the name). */
        total?: number;
        /** Position in the row (staggers the arrival). */
        index?: number;
        onClick: (id: string) => void;
    }
    const { category, total = 0, index = 0, onClick }: Props = $props();

    const FORMS: [string, string, string, string] = ["خدمة", "خدمات", "خدمات", "خدمة"];

    /* Arc over the disc: radius 44 around (48, 48), over the top, ends a touch under the horizontal. */
    const ARC = "M4.7 55.6 A44 44 0 1 1 91.3 55.6";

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
    onclick={() => onClick(category.id)}
    class="card group relative flex w-full flex-col items-center overflow-hidden px-2 pt-4 pb-5 text-center {seen
        ? 'is-seen'
        : ''}"
    style="--tint: var(--color-{category.accent}-container); --i:{index}; view-transition-name: category-{category.id}"
    aria-label="{category.title}، {total} {arabicCountNoun(total, FORMS)}"
>
    <span class="wash" aria-hidden="true"></span>

    <span class="mark" aria-hidden="true">
        <svg viewBox="0 0 96 96" class="arc"><path d={ARC} pathLength="1" /></svg>
        <span class="disc">
            {#if category.logo}
                <img src={category.logo} alt="" draggable="false" class="h-[50px] w-[50px] rounded-full object-cover" />
            {:else}
                <AppIcon name={category.icon} size={26} weight="fill" class="text-primary" />
            {/if}
        </span>
    </span>

    <span
        class="relative mt-2 grid min-h-[40px] place-items-center text-[13px] leading-[20px] font-bold text-on-surface"
        >{category.title}</span
    >
</button>

<style>
    .card {
        border-radius: 22px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition:
            transform var(--duration-fast) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard);
    }
    .card:active {
        transform: scale(0.97);
        border-color: color-mix(in srgb, var(--color-primary) 30%, var(--color-outline-variant));
    }

    /* The category's tint, high in the card, fading down. */
    .wash {
        position: absolute;
        inset-inline: 0;
        top: 0;
        height: 70%;
        background: linear-gradient(to bottom, color-mix(in srgb, var(--tint) 70%, transparent), transparent);
        opacity: 0;
        transition: opacity 900ms var(--ease-standard) calc(var(--i) * 120ms);
    }
    .is-seen .wash {
        opacity: 1;
    }

    /* ---------- Disc + arc ---------- */
    .mark {
        position: relative;
        display: grid;
        place-items: center;
        width: 96px;
        height: 96px;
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
        stroke: color-mix(in srgb, var(--color-secondary) 75%, transparent);
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        transition: stroke-dashoffset 900ms var(--ease-decelerate) calc(250ms + var(--i) * 140ms);
    }
    .is-seen .arc path {
        stroke-dashoffset: 0;
    }
    .card:active .arc {
        transform: rotate(-14deg);
    }
    .disc {
        position: relative;
        display: grid;
        place-items: center;
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: var(--color-surface-container);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--color-primary) 14%, transparent);
        opacity: 0;
        transform: scale(0.8);
        transition:
            opacity 500ms var(--ease-standard) calc(60ms + var(--i) * 140ms),
            transform 700ms var(--ease-spring) calc(60ms + var(--i) * 140ms);
    }
    .is-seen .disc {
        opacity: 1;
        transform: none;
    }
    .card:active .disc {
        transform: translateY(-3px);
        transition: transform var(--duration-base) var(--ease-decelerate);
    }

    @media (prefers-reduced-motion: reduce) {
        .card,
        .wash,
        .arc,
        .arc path,
        .disc {
            transition: none;
        }
    }
</style>
