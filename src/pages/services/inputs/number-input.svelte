<script lang="ts">
    import { convertArabicToEnglishNumbers } from "@/utils/arabic-to-english-numbers";
    import { lineClass } from "../components/field-styles";
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"number", string> = $props();

    // Arabic-Indic digits are accepted and stored as Latin ones.
    const normalise = (raw: string) => convertArabicToEnglishNumbers(raw).replace(/[^\d.]/g, "");
</script>

<input
    {id}
    type="text"
    inputmode="decimal"
    dir="ltr"
    placeholder={field.placeholder ?? "0"}
    {value}
    aria-invalid={invalid}
    oninput={(e) => {
        const clean = normalise(e.currentTarget.value);
        e.currentTarget.value = clean;
        onChange(clean);
    }}
    onblur={onBlur}
    class={lineClass("text-end tabular-nums")}
/>
