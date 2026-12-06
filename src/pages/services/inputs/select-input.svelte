<script lang="ts">
    import OptionSheet from "./option-sheet.svelte";
    import SelectTrigger from "./select-trigger.svelte";
    import type { InputProps } from "./types";

    const { field, value, id, onChange, onBlur }: InputProps<"select", string> = $props();
    let open = $state(false);
    const label = $derived(field.options.find((o) => o.value === value)?.label ?? "");
</script>

<SelectTrigger {id} text={label} placeholder={field.placeholder ?? "اختر"} onOpen={() => (open = true)} />
<OptionSheet
    {open}
    title={field.label}
    options={field.options}
    selected={value ? [value] : []}
    onChange={(v) => onChange(v[0] ?? "")}
    onClose={() => {
        open = false;
        onBlur();
    }}
/>
