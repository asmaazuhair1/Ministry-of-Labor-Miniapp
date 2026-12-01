<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { rise } from "@/utils/motion";
    import { lineClass } from "./field-styles";

    interface Props {
        id: string;
        value: string;
        options: string[];
        placeholder?: string;
        onChange: (value: string) => void;
    }

    const { id, value, options, placeholder = "ابحث او اختر...", onChange }: Props = $props();

    let open = $state(false);
    let query = $state("");

    const filtered = $derived(options.filter((o) => o.includes(query.trim())));

    function openList() {
        query = "";
        open = true;
    }

    function pick(option: string) {
        onChange(option);
        open = false;
    }

    function handleBlur() {
        // Delay so a tap on an option registers before the list closes.
        setTimeout(() => (open = false), 150);
    }
</script>

<div class="relative">
    <div class="flex items-center">
        <input
            {id}
            type="text"
            autocomplete="off"
            value={open ? query : value}
            placeholder={open && value ? value : placeholder}
            onfocus={openList}
            onblur={handleBlur}
            oninput={(e) => (query = e.currentTarget.value)}
            class={lineClass("min-w-0 flex-1")}
        />
        <AppIcon
            name="caret-down"
            size={18}
            class="mt-3 shrink-0 text-on-surface-muted transition-transform duration-[var(--duration-base)] {open
                ? 'rotate-180'
                : ''}"
        />
    </div>

    {#if open}
        <ul
            class="absolute z-20 mt-2 w-full max-h-64 overflow-y-auto rounded-frame bg-surface-container py-2 shadow-e3"
            transition:rise={{ y: -6 }}
        >
            {#each filtered as option (option)}
                <li>
                    <button
                        type="button"
                        onmousedown={(e) => e.preventDefault()}
                        onclick={() => pick(option)}
                        class="w-full min-h-11 px-4 py-2.5 text-start text-body transition active:bg-surface-container-high {option ===
                        value
                            ? 'font-bold text-primary'
                            : 'text-on-surface'}"
                    >
                        {option}
                    </button>
                </li>
            {:else}
                <li class="px-4 py-3 text-body text-on-surface-muted">لا توجد نتائج</li>
            {/each}
        </ul>
    {/if}
</div>
