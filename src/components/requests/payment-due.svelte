<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import CountUp from "@/components/ui/count-up.svelte";
    import { haptic } from "@/utils/superqi.util";

    /*
     * Payment due. A calm bill rather than a banner: a small "fee due" caption
     * with a breathing dot, the amount set large with the currency in gold, and
     * what it is for underneath. At the reading edge the wallet sits in the app's
     * disc under a thin gold arc, as on the service cards. One full-width action
     * closes the card.
     * Arrival: the arc is drawn over the disc while the amount counts up; the
     * pay button then carries a slow sheen. Pressing it nudges the arrow and
     * stretches its dash.
     */
    interface Props {
        amount: number;
        label: string;
        onPay: () => void;
    }
    const { amount, label, onPay }: Props = $props();

    const ARC = "M3.6 48.9 A39 39 0 1 1 80.4 48.9";
</script>

<section class="card p-4">
    <div class="flex items-center gap-4">
        <span class="mark" aria-hidden="true">
            <svg viewBox="0 0 84 84" class="arc"><path d={ARC} pathLength="1" /></svg>
            <span class="disc"><AppIcon name="wallet" size={26} weight="fill" /></span>
        </span>

        <div class="min-w-0 flex-1">
            <p class="flex items-center gap-2 text-[12px] leading-[18px] font-bold text-payment">
                <span class="beacon"></span>رسوم مستحقة
            </p>
            <p class="mt-1 flex items-baseline gap-1.5 text-on-surface">
                <span class="text-[26px] leading-[34px] font-bold tabular-nums"><CountUp value={amount} /></span>
                <span class="text-[13px] font-bold text-secondary">د.ع</span>
            </p>
            <p class="text-caption text-on-surface-muted line-clamp-2">{label}</p>
        </div>
    </div>

    <button
        type="button"
        class="pay mt-4"
        onclick={() => {
            haptic("light");
            onPay();
        }}
    >
        <span class="relative">ادفع الآن</span>
        <span class="go relative" aria-hidden="true">
            <span class="dash"></span>
            <AppIcon name="arrow-left" size={16} weight="bold" />
        </span>
    </button>
</section>

<style>
    .card {
        position: relative;
        border-radius: var(--radius-card);
        background: var(--color-surface-container);
        border: 1px solid var(--color-outline-variant);
    }

    /* ---------- Disc under a gold arc ---------- */
    .mark {
        position: relative;
        display: grid;
        width: 72px;
        height: 72px;
        flex-shrink: 0;
        place-items: center;
    }
    .arc {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
        fill: none;
    }
    .arc path {
        stroke: color-mix(in srgb, var(--color-secondary) 70%, transparent);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: draw 1100ms var(--ease-decelerate) 250ms forwards;
    }
    .disc {
        display: grid;
        width: 54px;
        height: 54px;
        place-items: center;
        border-radius: 999px;
        background: var(--color-primary-container);
        color: var(--color-primary);
        animation: settle 700ms var(--ease-spring) both;
    }

    .beacon {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: currentColor;
        animation: breathe 2.2s var(--ease-standard) infinite;
    }

    /* ---------- Pay ---------- */
    .pay {
        position: relative;
        display: flex;
        width: 100%;
        min-height: 50px;
        align-items: center;
        justify-content: space-between;
        overflow: hidden;
        padding: 0 18px;
        border-radius: var(--radius-card);
        background: var(--color-primary);
        color: var(--color-on-primary);
        font-size: 15px;
        font-weight: 700;
        transition: transform var(--duration-fast) var(--ease-standard);
    }
    .pay::before {
        content: "";
        position: absolute;
        inset: 0;
        width: 40%;
        background: linear-gradient(100deg, transparent, rgb(255 255 255 / 0.18), transparent);
        transform: translateX(260%);
        animation: sheen 3.6s var(--ease-standard) 1.4s infinite;
    }
    .pay:active {
        transform: scale(0.98);
    }
    .go {
        display: flex;
        align-items: center;
        gap: 4px;
        transition: transform var(--duration-base) var(--ease-decelerate);
    }
    .dash {
        width: 12px;
        height: 2px;
        border-radius: 2px;
        background: rgb(255 255 255 / 0.5);
        transition: width var(--duration-base) var(--ease-decelerate);
    }
    .pay:active .go {
        transform: translateX(-3px);
    }
    .pay:active .dash {
        width: 20px;
    }

    @keyframes draw {
        to {
            stroke-dashoffset: 0;
        }
    }
    @keyframes settle {
        from {
            opacity: 0;
            transform: scale(0.85);
        }
    }
    @keyframes breathe {
        0%,
        100% {
            opacity: 1;
        }
        50% {
            opacity: 0.35;
        }
    }
    @keyframes sheen {
        0% {
            transform: translateX(260%);
        }
        45%,
        100% {
            transform: translateX(-160%);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .arc path {
            animation: none;
            stroke-dashoffset: 0;
        }
        .disc,
        .beacon,
        .pay::before {
            animation: none;
        }
        .pay,
        .go,
        .dash {
            transition: none;
        }
    }
</style>
