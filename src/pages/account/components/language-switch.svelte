<script lang="ts">
    /** Two-option segmented control with the shared spring indicator. */
    import { tick } from "svelte";
    import { useSpringIndicator } from "@/hooks";
    import type { AppLanguage as Lang } from "@/store/language-state";

    interface Props {
        value: Lang;
        /** Called when the citizen picks the other language. */
        onchange?: (value: Lang) => void;
    }

    let { value = $bindable("ar"), onchange }: Props = $props();

    const options: { value: Lang; label: string }[] = [
        { value: "ar", label: "عربي" },
        { value: "ku", label: "کوردی" },
    ];

    let rail = $state<HTMLElement>();
    const buttons: Partial<Record<Lang, HTMLElement>> = {};
    const indicator = useSpringIndicator();

    $effect(() => {
        const key = value;
        tick().then(() => indicator.moveTo(rail, buttons[key]));
    });
</script>

<div class="switch" role="radiogroup" aria-label="اللغة" bind:this={rail}>
    <span class="pill" class:ready={indicator.ready} style:clip-path={indicator.clipPath} aria-hidden="true"></span>
    {#each options as option (option.value)}
        <button
            role="radio"
            aria-checked={value === option.value}
            class:active={value === option.value}
            bind:this={buttons[option.value]}
            onclick={() => {
                if (value === option.value) return;
                value = option.value;
                onchange?.(option.value);
            }}
        >
            {option.label}
        </button>
    {/each}
</div>

<style>
    .switch {
        position: relative;
        display: inline-flex;
        padding: 2px;
        border-radius: var(--radius-pill);
        background: color-mix(in srgb, var(--color-primary-container) 40%, transparent);
        border: 1px solid color-mix(in srgb, var(--color-primary) 15%, transparent);
    }

    .pill {
        position: absolute;
        inset: 0;
        border-radius: var(--radius-pill);
        background: linear-gradient(160deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, black));
        opacity: 0;
    }

    .pill.ready {
        opacity: 1;
    }

    button {
        position: relative;
        z-index: 1;
        min-width: 44px;
        min-height: 28px;
        padding: 0 10px;
        border: none;
        border-radius: var(--radius-pill);
        background: none;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 800;
        color: var(--color-on-surface);
        cursor: pointer;
        transition: color var(--duration-base) var(--ease-decelerate);
    }

    /* keeps a 48px touch target around the smaller visual */
    button::after {
        content: "";
        position: absolute;
        inset: -10px 0;
    }

    button.active {
        color: var(--color-on-primary);
    }
</style>
