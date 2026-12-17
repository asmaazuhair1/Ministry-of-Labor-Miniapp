<script lang="ts">
    import type { Snippet } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";

    interface Props {
        /** AppIcon name. */
        icon: string;
        title: string;
        subtitle?: string;
        /** Without onclick the row is static (e.g. it holds its own control). */
        onclick?: () => void;
        badge?: number;
        trailing?: Snippet;
    }

    let { icon, title, subtitle, onclick, badge, trailing }: Props = $props();
</script>

{#snippet body()}
    <span class="icon"><AppIcon name={icon} size={20} weight="duotone" /></span>
    <span class="text">
        <span class="title">{title}</span>
        {#if subtitle}<span class="sub">{subtitle}</span>{/if}
    </span>
    {#if badge}<span class="badge">{badge > 9 ? "9+" : badge}</span>{/if}
    {#if trailing}
        {@render trailing()}
    {:else if onclick}
        <span class="caret"><AppIcon name="caret-left" size={16} weight="bold" /></span>
    {/if}
{/snippet}

{#if onclick}
    <button class="row" {onclick}>{@render body()}</button>
{:else}
    <div class="row">{@render body()}</div>
{/if}

<style>
    .row {
        position: relative;
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 64px;
        padding: 10px 14px;
        border: none;
        background: none;
        font: inherit;
        text-align: start;
        color: var(--color-on-surface);
        -webkit-tap-highlight-color: transparent;
    }

    button.row {
        cursor: pointer;
        transition: background var(--duration-fast) linear;
    }

    /* press: tint + the icon springs back */
    button.row:active {
        background: color-mix(in srgb, var(--color-primary-container) 45%, transparent);
    }

    button.row:active .icon {
        transform: scale(0.9);
    }

    .icon {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--color-primary-container) 45%, transparent);
        color: var(--color-primary);
        border: 1px solid color-mix(in srgb, var(--color-primary) 15%, transparent);
        transition: transform var(--duration-base) var(--ease-spring);
    }

    .text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .title {
        font-size: 0.88rem;
        font-weight: 800;
    }

    .sub {
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--color-on-surface-variant);
    }

    .badge {
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        border-radius: var(--radius-pill);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.68rem;
        font-weight: 800;
        color: var(--color-on-primary);
        background: var(--color-danger);
    }

    .caret {
        display: flex;
        flex-shrink: 0;
        color: color-mix(in srgb, var(--color-primary) 60%, transparent);
        transition: translate var(--duration-base) var(--ease-spring);
    }

    button.row:active .caret {
        translate: -4px 0;
    }

    @media (prefers-reduced-motion: reduce) {
        .icon,
        button.row,
        .caret {
            transition: none;
        }
    }
</style>
