<script lang="ts">
    import OptionSheet from "./option-sheet.svelte";
    import SelectTrigger from "./select-trigger.svelte";
    import type { CascadeOption } from "@/types/form-fields";
    import type { InputProps } from "./types";

    /** Linked choices: each level offers the children of the one chosen above it. */
    const { field, value, id, onChange, onBlur }: InputProps<"cascade", string[]> = $props();
    let openLevel = $state<number | null>(null);

    const choicesAt = (level: number): CascadeOption[] => {
        let list: CascadeOption[] | undefined = field.options;
        for (let i = 0; i < level; i++) list = list?.find((o) => o.value === value[i])?.children;
        return list ?? [];
    };

    function pick(level: number, picked: string) {
        // Changing a level clears everything below it.
        onChange([...value.slice(0, level), picked].filter(Boolean));
    }
</script>

<div class="flex flex-col gap-4">
    {#each field.levels as level, i (i)}
        {@const options = choicesAt(i)}
        <div>
            <p class="mb-0.5 text-caption text-on-surface-variant">{level.label}</p>
            <SelectTrigger
                id={i === 0 ? id : `${id}-${i}`}
                text={options.find((o) => o.value === value[i])?.label ?? ""}
                placeholder={level.placeholder ?? "اختر"}
                disabled={i > 0 && !value[i - 1]}
                onOpen={() => (openLevel = i)}
            />
            <OptionSheet
                open={openLevel === i}
                title={level.label}
                searchable={options.length > 8}
                {options}
                selected={value[i] ? [value[i]] : []}
                onChange={(v) => pick(i, v[0] ?? "")}
                onClose={() => {
                    openLevel = null;
                    onBlur();
                }}
            />
        </div>
    {/each}
</div>
