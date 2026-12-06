<script lang="ts">
    import ChoiceOption from "../components/choice-option.svelte";
    import type { InputProps } from "./types";

    const { field, value, invalid, onChange, onBlur }: InputProps<"checkbox", boolean> = $props();
</script>

<div class="checkbox-row rounded-frame">
    <ChoiceOption
        label={field.label}
        checked={value}
        {invalid}
        onToggle={() => {
            onChange(!value);
            onBlur();
        }}
    />
</div>

<style>
    .checkbox-row {
        box-shadow: inset 0 0 0 1px var(--color-outline-variant);
    }
</style>
