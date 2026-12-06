<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";

    /** Dashed area that opens the file picker. */
    interface Props {
        id: string;
        accept: string;
        typesLabel: string;
        maxSizeMB: number;
        invalid: boolean;
        onPick: (file: File) => void;
    }
    const { id, accept, typesLabel, maxSizeMB, invalid, onPick }: Props = $props();

    let input: HTMLInputElement;
    function picked(e: Event) {
        const file = (e.currentTarget as HTMLInputElement).files?.[0];
        if (file) onPick(file);
        input.value = "";
    }
</script>

<input bind:this={input} {id} type="file" {accept} class="sr-only" onchange={picked} />
<button
    type="button"
    onclick={() => input.click()}
    class="pressable flex w-full flex-col items-center rounded-card border-2 border-dashed px-4 pt-6 pb-5 text-center {invalid
        ? 'border-danger/50 bg-danger-container/25'
        : 'border-outline-variant bg-surface'}"
>
    <span class="grid h-14 w-14 place-items-center rounded-full bg-primary-container/60 text-primary">
        <AppIcon name="cloud-arrow-up" size={26} />
    </span>
    <span class="mt-3 text-headline text-on-surface">اضغط هنا لرفع الملفات</span>
    <span class="mt-1 text-caption text-on-surface-variant"
        >يرجى إرفاق نسخة ضوئية (الحد الأقصى {maxSizeMB} ميغابايت)</span
    >
    <span class="mt-0.5 text-caption text-on-surface-muted">الأنواع المسموحة: <bdi dir="ltr">{typesLabel}</bdi></span>
    <span
        class="mt-4 rounded-frame border border-outline-variant bg-surface-container px-6 py-2.5 text-label text-primary"
        >اختيار ملف</span
    >
</button>
