<script lang="ts">
    import OptionSheet from "./option-sheet.svelte";
    import SelectTrigger from "./select-trigger.svelte";
    import ValueChips from "./value-chips.svelte";
    import type { InputProps } from "./types";

    /** Many choices, optionally capped by `maxSelections`. */
    const { field, value, id, onChange, onBlur }: InputProps<"multiselect", string[]> = $props();
    let open = $state(false);
    const chosen = $derived(field.options.filter((o) => value.includes(o.value)));
</script>

<SelectTrigger
    {id}
    text={chosen.length ? `تم اختيار ${chosen.length}` : ""}
    placeholder={field.placeholder ?? "اختر"}
    onOpen={() => (open = true)}
/>
<ValueChips items={chosen} onRemove={(v) => onChange(value.filter((x) => x !== v))} />
<OptionSheet
    {open}
    multiple
    max={field.maxSelections}
    searchable={field.options.length > 8}
    title={field.label}
    options={field.options}
    selected={value}
    {onChange}
    onClose={() => {
        open = false;
        onBlur();
    }}
/>
