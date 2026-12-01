<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { arabicCountNoun } from "@/utils/format.util";
    import type { ServiceCategory } from "@/types/services";

    /*
     * Category card, made to stand three in a row. Soft water fills the top in the
     * category's own tint and ends in a wave; the wave and its gold line run on from
     * card to card, and the emblem floats on it, bobbing very slightly. Same water as
     * the service cards below.
     */
    interface Props {
        category: ServiceCategory;
        /** Total services in the category. */
        total?: number;
        /** Services currently open for applications. */
        available?: number;
        /** Position in the row, so neighbouring waves join. */
        index?: number;
        onClick: (id: string) => void;
    }
    const { category, total = 0, available = 0, index = 0, onClick }: Props = $props();

    const FORMS: [string, string, string, string] = ["خدمة", "خدمات", "خدمات", "خدمة"];

    /* Half a wave per card, in a 100×96 box. */
    const dips = $derived(index % 2 === 0);
    const wave = (y: number, reach: number) => `M0 ${y} C32 ${y + reach} 68 ${y + reach} 100 ${y}`;
    const shore = $derived(wave(68, dips ? 20 : -20));
    const inner = $derived([wave(48, dips ? 16 : -16), wave(28, dips ? 12 : -12)]);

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
    class="card pressable group relative flex w-full flex-col items-center overflow-hidden rounded-card bg-surface-container px-1.5 pb-3.5 text-center shadow-e1 active:shadow-none {seen
        ? 'is-seen'
        : ''}"
    style="--tint: var(--color-{category.accent}-container); --i:{index}; view-transition-name: category-{category.id}"
    aria-label="{category.title}، {total} {arabicCountNoun(total, FORMS)}"
>
    <svg class="water" viewBox="0 0 100 96" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="{shore} V0 H0 Z" class="fill" />
        {#each inner as d, i (i)}
            <path {d} class="current" style="--n:{i}" vector-effect="non-scaling-stroke" />
        {/each}
        <g class="shore"><path d={shore} class="thread" vector-effect="non-scaling-stroke" /></g>
    </svg>

    <span class="float {dips ? 'is-low' : ''}" aria-hidden="true">
        <span class="disc">
            {#if category.logo}
                <img src={category.logo} alt="" draggable="false" class="h-[46px] w-[46px] object-contain" />
            {:else}
                <AppIcon name={category.icon} size={26} weight="duotone" class="text-primary" />
            {/if}
        </span>
    </span>

    <span
        class="relative mt-[114px] grid min-h-[40px] flex-1 place-items-center text-[13px] leading-[20px] font-bold text-on-surface"
        >{category.title}</span
    >
    <span
        class="relative mt-1.5 inline-flex items-center gap-1.5 text-caption text-on-surface-variant"
        aria-hidden="true"
    >
        <span class="h-1.5 w-1.5 rotate-45 rounded-[1px] {available > 0 ? 'bg-secondary' : 'bg-outline'}"></span>
        <span class="tabular-nums">{total}</span>
        {arabicCountNoun(total, FORMS)}
    </span>
</button>

<style>
    .water {
        position: absolute;
        inset-inline: 0;
        top: 0;
        width: 100%;
        height: 96px;
    }
    .fill {
        fill: color-mix(in srgb, var(--tint) 78%, var(--color-surface-container));
    }
    .current {
        stroke: var(--color-primary);
        stroke-width: 1.25;
        stroke-linecap: round;
        stroke-dasharray: 22 30;
        opacity: 0.18;
        animation: drift calc(9s + var(--n) * 3s) linear infinite;
    }
    .thread {
        stroke: var(--color-secondary);
        stroke-width: 1.75;
    }
    /* The gold line is drawn in reading order, one card handing it to the next. */
    .shore {
        clip-path: inset(-6px 0 -6px 100%);
        transition: clip-path 700ms linear calc(150ms + var(--i) * 620ms);
    }
    .is-seen .shore {
        clip-path: inset(-6px 0 -6px 0);
    }
    .float {
        position: absolute;
        left: 50%;
        top: 24px;
        margin-left: -30px;
        animation: bob 6s ease-in-out calc(var(--i) * -1.7s) infinite;
    }
    .float.is-low {
        top: 44px;
    }
    .disc {
        display: grid;
        place-items: center;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: var(--color-surface-container);
        box-shadow: 0 6px 18px color-mix(in srgb, var(--color-primary) 16%, transparent);
        opacity: 0;
        transform: translateY(16px);
        transition:
            opacity 600ms var(--ease-standard) calc(200ms + var(--i) * 140ms),
            transform 900ms var(--ease-decelerate) calc(200ms + var(--i) * 140ms);
    }
    .is-seen .disc {
        opacity: 1;
        transform: none;
    }
    .card:active .disc {
        transform: scale(1.06);
        transition: transform var(--duration-base) var(--ease-decelerate);
    }
    @keyframes drift {
        to {
            stroke-dashoffset: 104;
        }
    }
    @keyframes bob {
        50% {
            transform: translateY(3px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .current,
        .float {
            animation: none;
        }
        .shore,
        .disc,
        .card:active .disc {
            transition: none;
        }
    }
</style>
