<script lang="ts">
    import { convertArabicToEnglishNumbers } from "@/utils/arabic-to-english-numbers";
    import { lineClass } from "../components/field-styles";
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"phone", string> = $props();
</script>

<div class="flex items-center gap-3">
    <input
        {id}
        type="tel"
        inputmode="numeric"
        autocomplete="tel"
        dir="ltr"
        maxlength="11"
        placeholder={field.placeholder ?? "07XXXXXXXXX"}
        {value}
        aria-invalid={invalid}
        oninput={(e) => {
            const clean = convertArabicToEnglishNumbers(e.currentTarget.value).replace(/\D/g, "");
            e.currentTarget.value = clean;
            onChange(clean);
        }}
        onblur={onBlur}
        class={lineClass("min-w-0 flex-1 text-end tabular-nums")}
    />
    <span class="shrink-0 pt-[16px] text-[15px] font-bold text-primary" dir="ltr">+964</span>
</div>
