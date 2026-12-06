<script lang="ts">
    import OptionSheet from "./option-sheet.svelte";
    import SelectTrigger from "./select-trigger.svelte";
    import ValueChips from "./value-chips.svelte";
    import type { InputProps } from "./types";

    /** Items the citizen orders with the request; prices show in the list. */
    const { field, value, id, onChange, onBlur }: InputProps<"product", string[]> = $props();
    let open = $state(false);
    const chosen = $derived(field.options.filter((o) => value.includes(o.value)));
    const total = $derived(chosen.reduce((sum, o) => sum + (o.price ?? 0), 0));
</script>

<SelectTrigger
    {id}
    text={chosen.length ? `تم اختيار ${chosen.length}` : ""}
    placeholder={field.placeholder ?? "اختر المنتجات..."}
    onOpen={() => (open = true)}
/>
<ValueChips items={chosen} onRemove={(v) => onChange(value.filter((x) => x !== v))} />
{#if total}
    <p class="mt-2 text-caption text-on-surface-variant">
        المجموع: <span class="font-bold text-secondary tabular-nums">{total.toLocaleString("en-US")} د.ع</span>
    </p>
{/if}
<OptionSheet
    {open}
    multiple
    max={field.maxSelections}
    title={field.label}
    options={field.options}
    selected={value}
    {onChange}
    onClose={() => {
        open = false;
        onBlur();
    }}
/>
