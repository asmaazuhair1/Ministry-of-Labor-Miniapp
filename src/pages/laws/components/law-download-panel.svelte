<script lang="ts">
    import { onDestroy } from "svelte";
    import { fade } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";

    /*
     * Download card: the file as a row (a PDF plate, the name, its size), then one
     * full-width button. When a file exists the button answers in three calm beats:
     * a fill runs across it ("جارٍ التحميل"), it settles on a check ("تم التحميل"),
     * then returns to idle. Without a file (demo) it only hands over to `onDownload`,
     * which explains why, so it never claims a download that did not happen.
     */
    interface Props {
        fileName: string;
        fileSize?: string;
        /** False in demo mode: no file to fetch, so no progress beats. */
        hasFile: boolean;
        onDownload: () => void;
    }
    const { fileName, fileSize, hasFile, onDownload }: Props = $props();

    type Phase = "idle" | "downloading" | "done";
    const DOWNLOADING_MS = 900;
    const DONE_MS = 1800;

    let phase = $state<Phase>("idle");
    let timer: ReturnType<typeof setTimeout> | undefined;

    function handleClick(): void {
        if (phase !== "idle") return;
        onDownload();
        if (!hasFile) return;
        phase = "downloading";
        timer = setTimeout(() => {
            phase = "done";
            timer = setTimeout(() => (phase = "idle"), DONE_MS);
        }, DOWNLOADING_MS);
    }

    onDestroy(() => clearTimeout(timer));
</script>

<section class="ldp p-4">
    <div class="flex items-center gap-3">
        <span
            class="pdf flex h-12 w-10 shrink-0 flex-col items-center justify-end rounded-lg pb-1.5"
            aria-hidden="true"
        >
            <span class="text-[9.5px] font-black tracking-wide" dir="ltr">PDF</span>
        </span>
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="truncate text-[13px] font-bold text-on-surface">{fileName}</span>
            {#if fileSize}
                <span class="text-[11.5px] text-on-surface-variant"><bdi dir="ltr">PDF · {fileSize}</bdi></span>
            {/if}
        </div>
    </div>

    <button
        type="button"
        class="btn pressable relative mt-4 flex min-h-13 w-full items-center justify-center overflow-hidden text-[14px] font-bold text-on-primary"
        aria-live="polite"
        onclick={handleClick}
    >
        {#if phase === "downloading"}
            <span class="fill absolute inset-y-0 start-0" style:animation-duration="{DOWNLOADING_MS}ms"></span>
        {/if}
        {#key phase}
            <span class="relative flex items-center gap-2" in:fade={{ duration: 160 }}>
                {#if phase === "done"}
                    <span class="pop flex"><AppIcon name="check-circle" size={20} weight="fill" /></span>
                    تم التحميل
                {:else if phase === "downloading"}
                    <span class="drop flex"><AppIcon name="download" size={18} weight="bold" /></span>
                    جارٍ التحميل
                {:else}
                    <span class="nudge flex"><AppIcon name="download" size={18} weight="bold" /></span>
                    تحميل PDF
                {/if}
            </span>
        {/key}
    </button>
</section>

<style>
    .ldp {
        border-radius: var(--radius-card);
        border: 1px solid color-mix(in srgb, var(--color-outline-variant) 70%, transparent);
        background: var(--color-surface-container);
        animation: rise 480ms cubic-bezier(0.22, 1, 0.36, 1) 1380ms backwards;
    }
    .pdf {
        color: var(--color-primary);
        background: color-mix(in srgb, var(--color-primary-container) 45%, var(--color-surface-container));
        border: 1px solid color-mix(in srgb, var(--color-primary) 30%, transparent);
    }
    .btn {
        border-radius: var(--radius-card);
        background: var(--color-primary);
        box-shadow: 0 8px 20px color-mix(in srgb, var(--color-primary) 28%, transparent);
    }
    .btn:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
    }
    .fill {
        width: 100%;
        background: rgb(0 0 0 / 0.18);
        transform-origin: right;
        animation: fill linear forwards;
    }
    :global([dir="ltr"]) .fill {
        transform-origin: left;
    }
    .drop {
        animation: drop 900ms ease-in-out infinite;
    }
    /* Idle: the arrow dips twice every few seconds, inviting the tap. */
    .nudge {
        animation: nudge 3.2s ease-in-out 2.4s infinite;
    }
    .pop {
        animation: pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes nudge {
        0%,
        30%,
        100% {
            translate: 0 0;
        }
        8%,
        22% {
            translate: 0 3px;
        }
        15% {
            translate: 0 -1px;
        }
    }
    @keyframes rise {
        from {
            opacity: 0;
            translate: 0 10px;
        }
    }
    @keyframes fill {
        from {
            transform: scaleX(0);
        }
    }
    @keyframes drop {
        0%,
        100% {
            translate: 0 -2px;
        }
        50% {
            translate: 0 2px;
        }
    }
    @keyframes pop {
        from {
            scale: 0.5;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .ldp,
        .fill,
        .drop,
        .nudge,
        .pop {
            animation: none;
        }
    }
</style>
