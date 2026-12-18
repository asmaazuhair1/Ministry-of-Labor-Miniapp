<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";

    /*
     * A number in a framed node: a ring that draws itself in, and an arc that orbits
     * while its item is open. Items already read can keep a gold frame and a check.
     * Used by the numbered cards on the privacy policy and the help centre.
     */
    interface Props {
        /** What the face shows (1-based number). */
        value: number;
        /** Position in the list, for the staggered entrance. */
        index: number;
        open: boolean;
        /** Already read: gold frame, and a check while closed. */
        seen?: boolean;
        /** Colour of the orbiting arc. */
        arc?: "gold" | "teal";
    }

    let { value, index, open, seen = false, arc = "gold" }: Props = $props();
</script>

<span class="node" class:open class:seen class:teal={arc === "teal"} style:--i={index} aria-hidden="true">
    <svg class="frame" viewBox="0 0 44 44" fill="none">
        <circle class="ring" cx="22" cy="22" r="21" pathLength="100" />
        <circle class="arc" cx="22" cy="22" r="21" pathLength="100" />
    </svg>
    <span class="face">
        {#if seen && !open}<AppIcon name="check" size={13} weight="bold" />{:else}{value}{/if}
    </span>
</span>

<style>
    .node {
        position: relative;
        z-index: 1;
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
    }
    .frame {
        position: absolute;
        inset: -8px;
        width: calc(100% + 16px);
        height: calc(100% + 16px);
        overflow: visible;
        transform: rotate(-90deg);
    }
    .ring {
        stroke: color-mix(in srgb, var(--color-primary) 30%, transparent);
        stroke-width: 1;
        stroke-dasharray: 100;
        animation: ring-draw 0.9s cubic-bezier(0.22, 1, 0.36, 1) calc(0.2s + min(var(--i), 7) * 90ms) backwards;
        transition: stroke 0.4s;
    }
    .arc {
        stroke: var(--color-secondary);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-dasharray: 22 78;
        opacity: 0;
        transform-origin: 22px 22px;
        transition: opacity 0.35s;
    }
    .teal .arc {
        stroke: color-mix(in srgb, var(--color-primary) 65%, transparent);
    }
    .open .arc {
        opacity: 1;
        animation: orbit 3.2s linear infinite;
    }
    .seen .ring {
        stroke: color-mix(in srgb, var(--color-secondary) 60%, transparent);
    }

    .face {
        width: 30px;
        height: 30px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        font-size: 0.8125rem;
        font-weight: 800;
        color: var(--color-primary);
        background: linear-gradient(160deg, var(--color-surface-container) 0%, var(--color-primary-container) 100%);
        border: 1px solid color-mix(in srgb, var(--color-primary) 14%, transparent);
        animation: face-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) calc(0.1s + min(var(--i), 7) * 90ms) backwards;
        transition:
            background-color 0.35s,
            color 0.35s,
            border-color 0.35s,
            transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .seen .face {
        color: color-mix(in srgb, var(--color-secondary) 80%, black);
        border-color: color-mix(in srgb, var(--color-secondary) 45%, transparent);
        background: var(--color-secondary-container);
    }
    /* gold cards fill the open node; teal ones only lift it */
    .open:not(.teal) .face {
        color: var(--color-on-primary);
        background: var(--color-primary);
        border-color: var(--color-primary);
    }
    .open .face {
        transform: scale(1.06);
    }
    :global(button:active) .face {
        transform: scale(0.9);
    }

    @keyframes ring-draw {
        from {
            stroke-dashoffset: 100;
        }
    }
    @keyframes orbit {
        to {
            transform: rotate(360deg);
        }
    }
    @keyframes face-pop {
        from {
            transform: scale(0.4);
            opacity: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .ring,
        .face,
        .open .arc {
            animation: none;
        }
        .face,
        .ring {
            transition: none;
        }
    }
</style>
