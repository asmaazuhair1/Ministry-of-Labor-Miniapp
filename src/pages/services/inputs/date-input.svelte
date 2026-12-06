<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { formatArabicDate } from "@/utils/format.util";
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"date", string> = $props();
</script>

<div class="date relative flex h-[52px] items-center gap-3">
    <AppIcon name="calendar" size={18} class="shrink-0 text-on-surface-muted" />
    <span class="flex-1 text-[16px] {value ? 'font-bold text-on-surface' : 'text-on-surface-muted'}">
        {value ? formatArabicDate(value) : (field.placeholder ?? "يرجى اختيار التاريخ")}
    </span>
    <AppIcon name="caret-down" size={16} class="shrink-0 text-on-surface-muted" />
    <input
        {id}
        type="date"
        {value}
        aria-invalid={invalid}
        onclick={(e) => e.currentTarget.showPicker?.()}
        onchange={(e) => onChange(e.currentTarget.value)}
        onblur={onBlur}
        class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
    />
</div>

<style>
    .date {
        border-bottom: 1.5px solid var(--color-outline-variant);
    }
    .date:focus-within {
        border-color: var(--color-secondary);
    }
</style>
