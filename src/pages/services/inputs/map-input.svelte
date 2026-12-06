<script lang="ts">
    import MapPicker from "@/components/map/map-picker.svelte";
    import type { MapValue } from "@/types/form-fields";
    import type { InputProps } from "./types";

    const { value, invalid, onChange, onBlur }: InputProps<"map", MapValue | null> = $props();
</script>

<MapPicker
    {value}
    {invalid}
    onChange={(v) => {
        onChange(v);
        onBlur();
    }}
/>
