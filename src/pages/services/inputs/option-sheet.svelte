<script lang="ts">
    import SearchInput from "@/components/search-input.svelte";
    import Button from "@/components/ui/button.svelte";
    import Sheet from "@/components/ui/sheet.svelte";
    import { formatArabicNumber } from "@/utils/format.util";
    import ChoiceOption from "../components/choice-option.svelte";

    /** Bottom sheet of choices: one (closes on pick) or many (with an optional limit), searchable. */
    interface Props {
        open: boolean;
        title: string;
        options: { value: string; label: string; price?: number }[];
        selected: string[];
        multiple?: boolean;
        max?: number;
        searchable?: boolean;
        onChange: (selected: string[]) => void;
        onClose: () => void;
    }
    const {
        open,
        title,
        options,
        selected,
        multiple = false,
        max,
        searchable = false,
        onChange,
        onClose,
    }: Props = $props();

    let query = $state("");
    const visible = $derived(query.trim() ? options.filter((o) => o.label.includes(query.trim())) : options);
    const full = $derived(!!max && selected.length >= max);

    function toggle(value: string) {
        if (!multiple) {
            onChange(selected[0] === value ? [] : [value]);
            close();
            return;
        }
        if (selected.includes(value)) onChange(selected.filter((v) => v !== value));
        else if (!full) onChange([...selected, value]);
    }
    function close() {
        query = "";
        onClose();
    }
</script>

<Sheet {open} {title} onClose={close}>
    {#if searchable}
        <div class="mb-3"><SearchInput value={query} placeholder="ابحث..." onInput={(v) => (query = v)} /></div>
    {/if}
    {#if multiple && max}
        <p class="mb-2 text-caption {full ? 'font-bold text-secondary' : 'text-on-surface-variant'}" aria-live="polite">
            {full
                ? `وصلت إلى الحد الأقصى (${formatArabicNumber(max)})`
                : `يمكنك اختيار ${formatArabicNumber(max)} كحد أقصى`}
        </p>
    {/if}
    <div
        class="-mx-1 flex max-h-[52vh] flex-col gap-1.5 overflow-y-auto px-1 pb-1"
        role={multiple ? "group" : "radiogroup"}
        aria-label={title}
    >
        {#each visible as option (option.value)}
            {@const checked = selected.includes(option.value)}
            {@const blocked = multiple && full && !checked}
            <div class={blocked ? "pointer-events-none opacity-40" : ""} aria-disabled={blocked || undefined}>
                <ChoiceOption
                    radio={!multiple}
                    label={option.label}
                    fee={option.price}
                    {checked}
                    onToggle={() => toggle(option.value)}
                />
            </div>
        {:else}
            <p class="py-6 text-center text-body text-on-surface-variant">لا توجد نتائج</p>
        {/each}
    </div>
    {#if multiple}
        <Button size="lg" block class="mt-4 rounded-frame" onclick={close}>تم</Button>
    {/if}
</Sheet>
