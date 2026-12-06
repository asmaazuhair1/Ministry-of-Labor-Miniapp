<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";

    /** The line a select sits on: shows the choice (or a placeholder) and opens the choices. */
    interface Props {
        id: string;
        text: string;
        placeholder: string;
        icon?: "chevron" | "search";
        disabled?: boolean;
        onOpen: () => void;
    }
    const { id, text, placeholder, icon = "chevron", disabled = false, onOpen }: Props = $props();
</script>

<button
    {id}
    type="button"
    {disabled}
    onclick={onOpen}
    aria-haspopup="dialog"
    class="trigger relative flex h-[52px] w-full items-center gap-2.5 text-start disabled:opacity-45"
>
    {#if icon === "search"}
        <AppIcon name="magnifying-glass" size={18} class="shrink-0 text-on-surface-muted" />
    {/if}
    <span class="min-w-0 flex-1 truncate text-[16px] {text ? 'font-bold text-on-surface' : 'text-on-surface-muted'}"
        >{text || placeholder}</span
    >
    {#if icon === "chevron"}
        <AppIcon name="caret-down" size={18} class="shrink-0 text-on-surface-muted" />
    {/if}
</button>

<style>
    .trigger {
        border-bottom: 1.5px solid var(--color-outline-variant);
    }
    .trigger::after {
        content: "";
        position: absolute;
        inset-inline: 0;
        bottom: -1.5px;
        height: 2px;
        background: var(--color-secondary);
        transform: scaleX(0);
        transform-origin: right;
        transition: transform var(--duration-hero) var(--ease-decelerate);
    }
    .trigger:focus-visible {
        outline: none;
    }
    .trigger:focus-visible::after {
        transform: none;
    }
    @media (prefers-reduced-motion: reduce) {
        .trigger::after {
            transition: none;
        }
    }
</style>
