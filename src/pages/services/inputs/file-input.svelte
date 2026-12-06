<script lang="ts">
    import { acceptAttribute, kindsLabel, MAX_FILE_MB, validateFile } from "@/utils/file-validation";
    import Dropzone from "./dropzone.svelte";
    import PickedFile from "./picked-file.svelte";
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"file", File | null> = $props();
    const max = $derived(field.maxSizeMB ?? MAX_FILE_MB);
    let rejected = $state("");
</script>

{#if value}
    <PickedFile file={value} onRemove={() => onChange(null)} />
{:else}
    <Dropzone
        {id}
        accept={acceptAttribute(field.accept)}
        typesLabel={kindsLabel(field.accept)}
        maxSizeMB={max}
        invalid={invalid || !!rejected}
        onPick={(file) => {
            rejected = validateFile(file, { accept: field.accept, maxSizeMB: max }) ?? "";
            if (!rejected) onChange(file);
            onBlur();
        }}
    />
    {#if rejected}<p class="mt-2 text-caption font-bold text-danger" role="alert">{rejected}</p>{/if}
{/if}
