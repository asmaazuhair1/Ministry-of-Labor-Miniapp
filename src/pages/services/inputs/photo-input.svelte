<script lang="ts">
    import { compressImageToSize } from "@/utils/image-compress";
    import { acceptAttribute, kindsLabel, MAX_FILE_MB, PHOTO_KINDS, validateFile } from "@/utils/file-validation";
    import Dropzone from "./dropzone.svelte";
    import PickedFile from "./picked-file.svelte";
    import type { InputProps } from "./types";

    /** Personal photo: JPG/PNG, shown as a preview, compressed before it is sent. */
    const { field, value, id, invalid, onChange, onBlur }: InputProps<"photo", File | null> = $props();
    const max = $derived(field.maxSizeMB ?? MAX_FILE_MB);
    /** Photos are compressed to stay well under the limit. */
    const TARGET_BYTES = 1024 * 1024;

    let rejected = $state("");
    let working = $state(false);
    let preview = $state("");

    $effect(() => {
        if (!value) {
            preview = "";
            return;
        }
        const url = URL.createObjectURL(value);
        preview = url;
        return () => URL.revokeObjectURL(url);
    });

    async function take(file: File) {
        rejected = validateFile(file, { accept: PHOTO_KINDS, maxSizeMB: max }) ?? "";
        onBlur();
        if (rejected) return;
        working = true;
        const small = await compressImageToSize(file, TARGET_BYTES);
        working = false;
        onChange(small);
    }
</script>

{#if value}
    <PickedFile file={value} {preview} onRemove={() => onChange(null)} />
{:else if working}
    <p class="rounded-card bg-surface px-4 py-6 text-center text-body text-on-surface-variant" aria-live="polite">
        جارٍ تجهيز الصورة...
    </p>
{:else}
    <Dropzone
        {id}
        accept={acceptAttribute(PHOTO_KINDS)}
        typesLabel={kindsLabel(PHOTO_KINDS)}
        maxSizeMB={max}
        invalid={invalid || !!rejected}
        onPick={take}
    />
    {#if rejected}<p class="mt-2 text-caption font-bold text-danger" role="alert">{rejected}</p>{/if}
{/if}
