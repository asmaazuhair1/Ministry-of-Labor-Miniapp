<script lang="ts">
    import { Tween } from "svelte/motion";
    import AppIcon from "@/components/app-icon.svelte";
    import { MAX_UPLOAD_MB } from "@/config/demo/application-form.demo";
    import { duration, easing, pop, reducedMotion } from "@/utils/motion";

    /** Upload field: a small page that fills up as the file is taken in. */
    interface Props {
        id: string;
        file: File | null;
        error?: string;
        onChange: (file: File | null) => void;
    }

    const { id, file, error, onChange }: Props = $props();

    let input: HTMLInputElement;
    let sizeError = $state("");
    let pending = $state<File | null>(null);
    const progress = new Tween(0, { duration: duration("hero"), easing: easing("decelerate") });

    async function handleChange(e: Event) {
        const picked = (e.currentTarget as HTMLInputElement).files?.[0] ?? null;
        if (!picked) return;
        if (picked.size > MAX_UPLOAD_MB * 1024 * 1024) {
            sizeError = `حجم الملف أكبر من ${MAX_UPLOAD_MB} ميغابايت`;
            input.value = "";
            return;
        }
        sizeError = "";
        if (reducedMotion()) {
            onChange(picked);
            return;
        }
        pending = picked;
        await progress.set(0, { duration: 0 });
        await progress.set(1);
        pending = null;
        onChange(picked);
    }

    function clear() {
        input.value = "";
        onChange(null);
    }

    const message = $derived(sizeError || error);
    const extension = $derived((file?.name.split(".").pop() ?? "").toUpperCase().slice(0, 4));
</script>

<div>
    <input
        bind:this={input}
        {id}
        type="file"
        accept="image/*,application/pdf"
        class="sr-only"
        onchange={handleChange}
    />

    <div class="flex items-center gap-3.5">
        <!-- A page that fills as the file is taken in -->
        <button
            type="button"
            class="page pressable"
            class:has-file={!!file}
            class:is-invalid={!!message && !file}
            onclick={() => input.click()}
            disabled={!!pending}
            tabindex="-1"
            aria-hidden="true"
        >
            <span class="ink" style="transform: scaleY({file ? 1 : pending ? progress.current : 0})"></span>
            <span class="relative">
                {#if file}
                    <span class="text-[11px] font-bold text-on-primary" in:pop>{extension}</span>
                {:else if pending}
                    <span class="text-[11px] font-bold text-on-surface tabular-nums"
                        >{Math.round(progress.current * 100)}%</span
                    >
                {:else}
                    <AppIcon name="plus" size={18} weight="bold" class="text-primary" />
                {/if}
            </span>
        </button>

        {#if file}
            <span class="min-w-0 flex-1" in:pop>
                <span class="block truncate text-[14px] font-bold text-on-surface"
                    ><bdi dir="ltr">{file.name}</bdi></span
                >
                <span class="block text-caption text-on-surface-variant"
                    ><bdi dir="ltr">{(file.size / 1024 / 1024).toFixed(2)} MB</bdi></span
                >
            </span>
            <button
                type="button"
                onclick={clear}
                aria-label="حذف الملف"
                class="pressable grid h-11 w-11 shrink-0 place-items-center rounded-full text-on-surface-variant active:bg-danger-container active:text-danger"
            >
                <AppIcon name="trash" size={18} />
            </button>
        {:else if pending}
            <span class="min-w-0 flex-1 truncate text-[14px] text-on-surface-variant" aria-live="polite"
                ><bdi dir="ltr">{pending.name}</bdi></span
            >
        {:else}
            <button type="button" onclick={() => input.click()} class="min-h-14 min-w-0 flex-1 text-start">
                <span class="block text-label text-primary">اختيار ملف</span>
                <span class="mt-0.5 block text-caption text-on-surface-variant"
                    >نسخة ضوئية · الحد الأقصى {MAX_UPLOAD_MB} ميغابايت</span
                >
            </button>
        {/if}
    </div>

    {#if message}
        <p class="mt-2 flex items-center gap-1 text-caption font-bold text-danger">
            <AppIcon name="warning-circle" size={14} weight="fill" />
            {message}
        </p>
    {/if}
</div>

<style>
    .page {
        position: relative;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        width: 46px;
        height: 58px;
        overflow: hidden;
        border-radius: 9px;
        background: color-mix(in srgb, var(--color-primary-container) 55%, var(--color-surface-container));
        clip-path: polygon(13px 0, 100% 0, 100% 100%, 0 100%, 0 13px);
    }
    .page.is-invalid {
        background: var(--color-danger-container);
    }
    .ink {
        position: absolute;
        inset: 0;
        background: color-mix(in srgb, var(--color-primary) 35%, var(--color-primary-container));
        transform-origin: bottom;
        transition: background-color var(--duration-slow) var(--ease-standard);
    }
    .has-file .ink {
        background: var(--color-primary);
    }
</style>
