<script lang="ts">
    import type { Snippet } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { rise } from "@/utils/motion";

    /*
     * One stop on the form's living thread. Its knot is hollow while empty, gold while
     * in hand and a tick once answered, when its stretch of thread lights up too.
     * `floating` fields carry their label on the line itself; it lifts when the field
     * is focused or filled, and a gold stroke draws beneath.
     */
    interface Props {
        label: string;
        /** id of the control the label belongs to. */
        forId?: string;
        done: boolean;
        /** Whether the control shows a value (lifts a floating label). */
        filled?: boolean;
        error?: string;
        /** The control prints its own error text. */
        quietError?: boolean;
        floating?: boolean;
        required?: boolean;
        last?: boolean;
        children: Snippet;
    }
    const {
        label,
        forId,
        done,
        filled = done,
        error,
        quietError = false,
        floating = false,
        required = true,
        last = false,
        children,
    }: Props = $props();
</script>

<div
    class="field"
    class:is-floating={floating}
    class:is-filled={filled}
    class:is-done={done && !error}
    class:is-error={!!error}
    class:is-last={last}
    data-invalid={!!error}
>
    <span class="knot" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none">
            <path class="tick" pathLength="1" d="M4.2 8.4 L6.9 11 L11.8 5.4" />
        </svg>
    </span>

    <label for={forId} class="label">
        {label}{#if required}<span class="star" aria-hidden="true">*</span>{/if}
    </label>

    <div class="control relative">
        {@render children()}
        {#if floating}<span class="stroke" aria-hidden="true"></span>{/if}
    </div>

    {#if error && !quietError}
        <p class="mt-2 flex items-center gap-1 text-caption font-bold text-danger" in:rise={{ y: -4 }}>
            <AppIcon name="warning-circle" size={14} weight="fill" />
            {error}
        </p>
    {/if}
</div>

<style>
    .field {
        --knot: 10px; /* knot centre from the field's top */
        position: relative;
        padding-inline-start: 34px;
    }
    .field.is-floating {
        --knot: 34px;
    }
    /* Stretch of thread down to the next stop. */
    .field::before,
    .field::after {
        content: "";
        position: absolute;
        right: 9px;
        top: var(--knot);
        bottom: -62px;
        width: 2px;
        border-radius: 1px;
        pointer-events: none;
    }
    .field::before {
        background: var(--color-outline-variant);
    }
    .field::after {
        background: var(--color-primary);
        transform: scaleY(0);
        transform-origin: top;
        transition: transform var(--duration-hero) var(--ease-decelerate);
    }
    .field.is-done::after {
        transform: none;
    }
    .field.is-last::before,
    .field.is-last::after {
        display: none;
    }

    .knot {
        position: absolute;
        z-index: 1;
        right: 0;
        top: calc(var(--knot) - 10px);
        display: grid;
        place-items: center;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid var(--color-outline);
        background: var(--color-surface-container);
        box-shadow: 0 0 0 4px var(--color-surface-container);
        scale: 0.7;
        transition:
            scale var(--duration-slow) var(--ease-spring),
            background-color var(--duration-base) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard);
    }
    .tick {
        stroke: var(--color-on-primary);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 1.01;
        transition: stroke-dashoffset var(--duration-slow) var(--ease-decelerate) 120ms;
    }
    .is-done .knot {
        scale: 1;
        border-color: var(--color-primary);
        background: var(--color-primary);
    }
    .is-done .tick {
        stroke-dashoffset: 0;
    }
    .field:focus-within .knot {
        scale: 1;
        border-color: var(--color-secondary);
    }
    .field:not(.is-done):focus-within .knot {
        background: var(--color-secondary-container);
    }
    .is-error .knot {
        scale: 0.85;
        border-color: var(--color-danger);
        background: var(--color-danger-container);
    }

    .label {
        display: block;
        margin-bottom: 10px;
        font-size: 14px;
        line-height: 20px;
        font-weight: 700;
        color: var(--color-on-surface);
    }
    .star {
        margin-inline-start: 4px;
        color: var(--color-danger);
        opacity: 0.75;
    }
    /* Floating label: rests on the line, lifts above it. */
    .is-floating .label {
        position: absolute;
        z-index: 1;
        inset-inline-start: 34px;
        top: 20px;
        margin: 0;
        line-height: 28px;
        max-width: calc(100% - 34px);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 15px;
        font-weight: 400;
        color: var(--color-on-surface-variant);
        transform-origin: top right;
        transition:
            transform var(--duration-base) var(--ease-decelerate),
            color var(--duration-base) var(--ease-standard);
        pointer-events: none;
    }
    .is-floating.is-filled .label,
    .is-floating:focus-within .label {
        transform: translateY(-20px) scale(0.83);
    }
    .is-floating:focus-within .label {
        color: var(--color-secondary);
    }
    .is-error .label {
        color: var(--color-danger);
    }
    .is-floating .control {
        border-bottom: 1.5px solid var(--color-outline-variant);
        transition: border-color var(--duration-base) var(--ease-standard);
    }
    .is-floating.is-error .control {
        border-color: color-mix(in srgb, var(--color-danger) 55%, transparent);
    }
    .stroke {
        position: absolute;
        inset-inline: 0;
        bottom: -1.5px;
        height: 2px;
        border-radius: 1px;
        background: var(--color-secondary);
        transform: scaleX(0);
        transform-origin: right;
        transition: transform var(--duration-hero) var(--ease-decelerate);
        pointer-events: none;
    }
    .field:focus-within .stroke {
        transform: none;
    }
    @media (prefers-reduced-motion: reduce) {
        .field::after,
        .knot,
        .tick,
        .label,
        .stroke {
            transition: none !important;
        }
    }
</style>
