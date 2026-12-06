<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { formatArabicNumber } from "@/utils/format.util";
    import { pop, rise } from "@/utils/motion";
    import FormField from "../components/form-field.svelte";
    import { initialFieldValues } from "../helpers/field-payload";
    import type { FieldValue, FieldValues, RepeaterRow } from "@/types/form-fields";
    import type { InputProps } from "./types";

    /** Groups of sub-fields the citizen can add and remove: "#1", "#2"… */
    interface Props extends InputProps<"repeater", RepeaterRow[]> {
        path: string;
    }
    const { field, value, onChange, path }: Props = $props();

    const canAdd = $derived(!field.maxRows || value.length < field.maxRows);

    function setCell(row: number, name: string, cell: FieldValue) {
        onChange(value.map((r, i) => (i === row ? { ...r, [name]: cell } : r)));
    }
</script>

<div class="flex flex-col gap-3">
    {#each value as row, i (i)}
        <section class="rounded-card border border-outline-variant bg-surface p-4" in:rise>
            <header class="mb-4 flex items-center justify-between">
                <h4 class="text-label text-on-surface tabular-nums">
                    <bdi dir="ltr">#{formatArabicNumber(i + 1)}</bdi>
                </h4>
                <button
                    type="button"
                    onclick={() => onChange(value.filter((_, k) => k !== i))}
                    aria-label="حذف #{i + 1}"
                    class="pressable inline-flex h-9 items-center gap-1.5 rounded-pill bg-danger-container/70 px-3 text-label text-danger"
                >
                    <AppIcon name="trash" size={15} /> حذف
                </button>
            </header>
            <div class="flex flex-col gap-6">
                {#each field.fields as sub (sub.name)}
                    <FormField
                        bare
                        config={sub}
                        path="{path}.{i}.{sub.name}"
                        value={(row as FieldValues)[sub.name]}
                        onChange={(v) => setCell(i, sub.name, v)}
                    />
                {/each}
            </div>
        </section>
    {/each}

    {#if canAdd}
        <button
            type="button"
            onclick={() => onChange([...value, initialFieldValues(field.fields)])}
            class="pressable flex h-[52px] w-full items-center justify-center gap-2 rounded-card border-2 border-dashed border-outline-variant text-label text-primary"
            in:pop
        >
            <AppIcon name="plus" size={16} weight="bold" /> إضافة
        </button>
    {/if}
</div>
