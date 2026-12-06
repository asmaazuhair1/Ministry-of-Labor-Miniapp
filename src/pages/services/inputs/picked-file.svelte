<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { formatFileSize } from "@/utils/file-validation";
    import { pop } from "@/utils/motion";

    /** A chosen file: its preview or type, name, size and a way to remove it. */
    interface Props {
        file: File;
        preview?: string;
        onRemove: () => void;
    }
    const { file, preview, onRemove }: Props = $props();
    const ext = $derived((file.name.split(".").pop() ?? "").toUpperCase().slice(0, 4));
</script>

<div class="flex items-center gap-3.5 rounded-card bg-surface p-2.5 pe-1" in:pop>
    {#if preview}
        <img src={preview} alt="" class="h-16 w-16 shrink-0 rounded-frame object-cover" />
    {:else}
        <span
            class="grid h-16 w-14 shrink-0 place-items-center rounded-frame bg-primary text-caption font-bold text-on-primary"
            >{ext}</span
        >
    {/if}
    <span class="min-w-0 flex-1">
        <span class="block truncate text-[14px] font-bold text-on-surface"><bdi dir="ltr">{file.name}</bdi></span>
        <span class="block text-caption text-on-surface-variant"><bdi dir="ltr">{formatFileSize(file.size)}</bdi></span>
    </span>
    <button
        type="button"
        onclick={onRemove}
        aria-label="حذف الملف"
        class="pressable grid h-11 w-11 shrink-0 place-items-center rounded-full text-on-surface-variant active:bg-danger-container active:text-danger"
    >
        <AppIcon name="trash" size={18} />
    </button>
</div>
