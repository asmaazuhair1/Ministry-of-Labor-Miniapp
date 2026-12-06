<script lang="ts">
    import { lineClass } from "../components/field-styles";
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"text", string> = $props();
</script>

<input
    {id}
    type="text"
    placeholder={field.placeholder ?? `أدخل ${field.label}`}
    {value}
    aria-invalid={invalid}
    oninput={(e) => onChange(e.currentTarget.value)}
    onblur={onBlur}
    class={lineClass()}
/>
