<script lang="ts">
    import { lineClass } from "../components/field-styles";
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"email", string> = $props();
</script>

<input
    {id}
    type="email"
    dir="ltr"
    autocomplete="email"
    inputmode="email"
    placeholder={field.placeholder ?? "example@mail.com"}
    {value}
    aria-invalid={invalid}
    oninput={(e) => onChange(e.currentTarget.value)}
    onblur={onBlur}
    class={lineClass("text-end")}
/>
