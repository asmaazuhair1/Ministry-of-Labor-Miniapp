<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import MapStatic from "@/components/map/map-static.svelte";
    import { formatFileSize } from "@/utils/file-validation";
    import { formatArabicDate, formatArabicNumber } from "@/utils/format.util";
    import Self from "./submitted-value.svelte";
    import type { MapValue, SubmittedField, SubmittedFile } from "@/types/form-fields";
    import type { RequestDocument } from "@/types/requests";

    /** One submitted answer, read back in the shape that suits its type. Empty → "—". */
    interface Props {
        field: SubmittedField;
        onPreview: (doc: RequestDocument) => void;
    }
    const { field, onPreview }: Props = $props();

    const v = $derived(field.value);
    const empty = $derived(
        v === null || v === undefined || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && v.length === 0),
    );
    const file = $derived(v as SubmittedFile);
    const open = (f: SubmittedFile) =>
        onPreview({ name: field.label, fileName: f.name, url: f.url, isImage: f.isImage });
</script>

{#if empty && field.type !== "checkbox"}
    <span class="text-headline text-on-surface-muted" aria-label="لا توجد قيمة">—</span>
{:else if field.type === "checkbox"}
    {#if v === true}
        <span class="inline-flex items-center gap-1.5 text-headline text-primary">
            <AppIcon name="check" size={16} weight="bold" /> نعم
        </span>
    {:else}
        <span class="inline-flex items-center gap-1.5 text-headline text-on-surface-variant">
            <AppIcon name="x" size={16} weight="bold" /> لا
        </span>
    {/if}
{:else if field.type === "phone"}
    <span class="text-headline text-on-surface tabular-nums" dir="ltr">+964 {v}</span>
{:else if field.type === "email"}
    <span class="text-headline break-all text-on-surface" dir="ltr">{v}</span>
{:else if field.type === "number"}
    <span class="text-headline text-on-surface tabular-nums">{formatArabicNumber(Number(v))}</span>
{:else if field.type === "date"}
    <span class="text-headline text-on-surface">{formatArabicDate(String(v))}</span>
{:else if ["select", "searchable-select", "multiselect", "product", "cascade"].includes(field.type)}
    <span class="mt-1 flex flex-wrap items-center gap-1.5">
        {#each v as string[] as item, i (i)}
            {#if field.type === "cascade" && i > 0}
                <AppIcon name="caret-left" size={12} class="text-on-surface-muted" />
            {/if}
            <span class="inline-flex h-8 items-center rounded-pill bg-primary-container px-3 text-label text-primary"
                >{item}</span
            >
        {/each}
    </span>
{:else if field.type === "map"}
    {@const at = v as MapValue}
    <span class="mt-1 block"><MapStatic lat={at.lat} lng={at.lng} /></span>
{:else if field.type === "document"}
    {@const doc = v as { url: string; fileName: string }}
    <a
        href={doc.url}
        download={doc.fileName}
        class="pressable mt-1 inline-flex h-11 items-center gap-2 rounded-frame bg-primary px-4 text-label text-on-primary"
    >
        <AppIcon name="download" size={16} weight="bold" /> تحميل المستند
    </a>
{:else if field.type === "photo" && file.url}
    <button
        type="button"
        onclick={() => open(file)}
        aria-label="عرض {field.label}"
        class="pressable mt-1 block overflow-hidden rounded-frame border border-outline-variant"
    >
        <img src={file.url} alt="" class="h-24 w-20 object-cover" />
    </button>
{:else if field.type === "file" || field.type === "photo"}
    <button
        type="button"
        onclick={() => open(file)}
        aria-label="عرض {file.name}"
        class="pressable mt-1 flex w-full items-center gap-3 rounded-frame bg-surface p-2 pe-3 text-start"
    >
        <span
            class="grid h-12 w-10 shrink-0 place-items-center rounded-[6px] bg-primary text-[10px] font-bold text-on-primary"
            >{(file.name.split(".").pop() ?? "").toUpperCase().slice(0, 4)}</span
        >
        <span class="min-w-0 flex-1">
            <span class="block truncate text-label text-on-surface"><bdi dir="ltr">{file.name}</bdi></span>
            {#if file.sizeBytes}
                <span class="block text-caption text-on-surface-variant"
                    ><bdi dir="ltr">{formatFileSize(file.sizeBytes)}</bdi></span
                >
            {/if}
        </span>
        <AppIcon name="eye" size={18} class="shrink-0 text-secondary" />
    </button>
{:else if field.type === "repeater"}
    <span class="mt-1 flex flex-col gap-2.5">
        {#each v as SubmittedField[][] as row, i (i)}
            <span class="block rounded-card border border-outline-variant bg-surface p-3.5">
                <span class="mb-2 block text-label text-secondary tabular-nums"
                    ><bdi dir="ltr">#{formatArabicNumber(i + 1)}</bdi></span
                >
                <dl class="flex flex-col gap-2.5">
                    {#each row as sub (sub.name)}
                        <div>
                            <dt class="text-caption text-on-surface-variant">{sub.label}</dt>
                            <dd><Self field={sub} {onPreview} /></dd>
                        </div>
                    {/each}
                </dl>
            </span>
        {/each}
    </span>
{:else}
    <span class="text-headline whitespace-pre-line text-on-surface">{v}</span>
{/if}
