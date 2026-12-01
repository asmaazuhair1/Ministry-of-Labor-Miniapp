<script lang="ts">
    import { haptic } from "@/utils/superqi.util";

    /** One answer to choose: a ring that fills, a label and, when it has one, its fee. */
    interface Props {
        label: string;
        fee?: number;
        checked: boolean;
        invalid?: boolean;
        /** Part of a pick-one group (announced as a radio). */
        radio?: boolean;
        onToggle: () => void;
    }

    const { label, fee, checked, invalid = false, radio = false, onToggle }: Props = $props();
</script>

<button
    type="button"
    role={radio ? "radio" : "checkbox"}
    aria-checked={checked}
    onclick={() => {
        haptic("light");
        onToggle();
    }}
    class="choice pressable flex min-h-14 w-full items-start gap-3 rounded-frame px-3.5 py-3.5 text-start"
    class:is-checked={checked}
    class:is-invalid={invalid && !checked}
>
    <span class="ring {radio ? 'rounded-full' : 'rounded-[7px]'}" aria-hidden="true">
        <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none">
            <path
                d="M3.5 8.4 L6.8 11.6 L12.6 5"
                pathLength="1"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="check"
            />
        </svg>
    </span>
    <span class="min-w-0 flex-1 text-[14px] leading-[22px] text-on-surface {checked ? 'font-bold' : ''}">{label}</span>
    {#if fee}
        <span class="shrink-0 text-label leading-[22px] text-secondary tabular-nums"
            >+{fee.toLocaleString("en-US")} <span class="text-caption font-normal">د.ع</span></span
        >
    {/if}
</button>

<style>
    .choice {
        position: relative;
        overflow: hidden;
        background: var(--color-surface);
    }
    /* The chosen answer is washed with colour from the reading side. */
    .choice::before {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
            to left,
            var(--color-primary-container),
            color-mix(in srgb, var(--color-primary-container) 35%, var(--color-surface))
        );
        opacity: 0;
        transform: translateX(12%);
        transition:
            opacity var(--duration-base) var(--ease-standard),
            transform var(--duration-slow) var(--ease-decelerate);
    }
    .choice.is-checked::before {
        opacity: 1;
        transform: none;
    }
    .choice.is-invalid {
        background: color-mix(in srgb, var(--color-danger-container) 45%, var(--color-surface));
    }
    .choice > * {
        position: relative;
    }
    .ring {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        flex-shrink: 0;
        border: 2px solid var(--color-outline);
        color: transparent;
        background: var(--color-surface-container);
        transition:
            background-color var(--duration-base) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard),
            scale var(--duration-slow) var(--ease-spring);
    }
    .is-checked .ring {
        border-color: var(--color-primary);
        background: var(--color-primary);
        color: var(--color-on-primary);
        scale: 1.08;
    }
    .check {
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 1.01;
        transition: stroke-dashoffset var(--duration-slow) var(--ease-decelerate);
    }
    .is-checked .check {
        stroke-dashoffset: 0;
    }
    @media (prefers-reduced-motion: reduce) {
        .choice::before,
        .ring,
        .check {
            transition: none;
        }
    }
</style>
