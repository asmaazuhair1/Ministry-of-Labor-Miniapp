<script lang="ts">
    import { onDestroy } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import Button from "@/components/ui/button.svelte";
    import Sheet from "@/components/ui/sheet.svelte";
    import { acceptAttribute, kindsLabel, MAX_FILE_MB, PHOTO_KINDS, validateFile } from "@/utils/file-validation";
    import { pop } from "@/utils/motion";

    /*
     * Replace a personal photo the ministry could not use. A portrait frame shows
     * how the photo should sit: head and shoulders on white, between corner marks.
     * Tapping it opens the picker; the chosen photo then takes the outline's place,
     * so it can be judged before it is sent.
     */
    interface Props {
        open: boolean;
        onClose: () => void;
        /** Sends the photo; reject to show an error and keep the choice. */
        onSend: (file: File) => Promise<void>;
    }
    const { open, onClose, onSend }: Props = $props();

    let input = $state<HTMLInputElement | null>(null);
    let file = $state<File | null>(null);
    let preview = $state("");
    let error = $state("");
    let sending = $state(false);

    function clear() {
        if (preview) URL.revokeObjectURL(preview);
        preview = "";
        file = null;
        error = "";
    }
    onDestroy(clear);

    function picked(e: Event) {
        const el = e.currentTarget as HTMLInputElement;
        const next = el.files?.[0];
        el.value = "";
        if (!next) return;
        const problem = validateFile(next, { accept: PHOTO_KINDS });
        if (problem) {
            error = problem;
            return;
        }
        clear();
        file = next;
        preview = URL.createObjectURL(next);
    }

    function unreadable() {
        clear();
        error = "تعذّر فتح الصورة. اختر صورة أخرى.";
    }

    function close() {
        if (sending) return;
        clear();
        onClose();
    }

    async function send() {
        if (!file || sending) return;
        sending = true;
        error = "";
        try {
            await onSend(file);
            clear();
        } catch {
            error = "تعذّر إرسال الصورة. حاول مرة أخرى.";
        } finally {
            sending = false;
        }
    }
</script>

<Sheet {open} title="رفع صورة شخصية" onClose={close}>
    <input
        bind:this={input}
        type="file"
        accept={acceptAttribute(PHOTO_KINDS)}
        class="hidden"
        onchange={picked}
        aria-hidden="true"
        tabindex="-1"
    />
    <div class="flex items-center gap-5">
        <button
            type="button"
            class="frame pressable"
            class:has-photo={!!preview}
            disabled={sending}
            onclick={() => input?.click()}
            aria-label={preview ? "تغيير الصورة" : "اختيار صورة"}
        >
            {#if preview}
                {#key preview}
                    <img src={preview} alt="الصورة المختارة" onerror={unreadable} in:pop />
                {/key}
            {:else}
                <svg viewBox="0 0 120 150" fill="none" aria-hidden="true">
                    <circle class="person" cx="60" cy="62" r="23" />
                    <path class="person" d="M18 150c0-31 17-50 42-50s42 19 42 50z" />
                    <path class="marks" d="M14 28V14h14M92 14h14v14M14 122v14h14M106 122v14H92" />
                </svg>
            {/if}
            <span class="badge" aria-hidden="true">
                <AppIcon name="camera" size={16} weight="fill" />
            </span>
        </button>
        <div class="min-w-0 flex-1">
            <ul class="flex flex-col gap-2.5 text-[14px] leading-[22px] text-on-surface">
                {#each ["صورة حديثة وواضحة", "خلفية بيضاء", "الوجه والكتفان داخل الإطار"] as rule (rule)}
                    <li class="flex items-start gap-2">
                        <AppIcon name="check" size={14} weight="bold" class="mt-1 shrink-0 text-primary" />
                        {rule}
                    </li>
                {/each}
            </ul>
            <p class="mt-3 text-caption text-on-surface-variant">
                <bdi>{kindsLabel(PHOTO_KINDS)}</bdi> · حتى {MAX_FILE_MB} ميغابايت
            </p>
        </div>
    </div>

    {#if error}
        <p class="mt-4 text-caption font-bold text-danger" role="alert">{error}</p>
    {/if}

    <div class="mt-6 flex flex-col gap-2">
        {#if file}
            <Button size="lg" block loading={sending} onclick={send}>إرسال الصورة</Button>
            <Button variant="ghost" block disabled={sending} onclick={() => input?.click()}>تغيير الصورة</Button>
        {:else}
            <Button size="lg" block onclick={() => input?.click()}>اختيار صورة</Button>
            <Button variant="ghost" block onclick={close}>الرجوع</Button>
        {/if}
    </div>
</Sheet>

<style>
    .frame {
        position: relative;
        width: 120px;
        height: 150px;
        flex-shrink: 0;
        border-radius: 12px;
        background: white;
        box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-primary) 22%, var(--color-outline-variant));
        transition: box-shadow var(--duration-fast) var(--ease-standard);
    }
    .frame svg,
    .frame img {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        object-fit: cover;
    }
    .frame.has-photo {
        box-shadow: 0 0 0 2px var(--color-primary);
    }
    .person {
        fill: var(--color-primary-container);
    }
    .marks {
        stroke: var(--color-secondary);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
    .badge {
        position: absolute;
        inset-inline-end: -8px;
        bottom: -8px;
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 3px solid var(--color-surface-container);
        background: var(--color-primary);
        color: var(--color-on-primary);
    }
    @media (prefers-reduced-motion: no-preference) {
        /* The marks close in once on the outline, like a lens finding focus. */
        .marks {
            transform-origin: 60px 75px;
            animation: focus 900ms var(--ease-decelerate) 250ms both;
        }
    }
    @keyframes focus {
        from {
            opacity: 0;
            transform: scale(1.12);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }
</style>
