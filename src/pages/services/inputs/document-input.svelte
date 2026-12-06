<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import type { InputProps } from "./types";

    /** A file the service provides for the citizen to download (e.g. a template to fill). */
    const { field }: InputProps<"document", null> = $props();
</script>

<a
    href={field.document.url}
    download={field.document.fileName}
    class="pressable flex h-[52px] w-full items-center justify-center gap-2 rounded-frame bg-primary text-label text-on-primary shadow-e1"
>
    <AppIcon name="download" size={18} weight="bold" />
    تحميل المستند
</a>
{#if field.hint}
    <p class="mt-2 text-caption text-on-surface-variant">{field.hint}</p>
{/if}
