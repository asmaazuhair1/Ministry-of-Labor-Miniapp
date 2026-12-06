<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { pop } from "@/utils/motion";

    /** Chosen values as removable chips. */
    interface Props {
        items: { value: string; label: string }[];
        onRemove: (value: string) => void;
    }
    const { items, onRemove }: Props = $props();
</script>

{#if items.length}
    <ul class="mt-3 flex flex-wrap gap-2">
        {#each items as item (item.value)}
            <li in:pop>
                <span
                    class="inline-flex h-8 items-center gap-1 rounded-pill bg-primary-container ps-3 pe-1 text-label text-primary"
                >
                    {item.label}
                    <button
                        type="button"
                        onclick={() => onRemove(item.value)}
                        aria-label="إزالة {item.label}"
                        class="grid h-7 w-7 place-items-center rounded-full active:bg-surface-container"
                    >
                        <AppIcon name="x" size={12} weight="bold" />
                    </button>
                </span>
            </li>
        {/each}
    </ul>
{/if}
