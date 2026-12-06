<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import SubmittedValue from "./submitted-value.svelte";
    import type { SubmittedField } from "@/types/form-fields";
    import type { RequestDocument, RequestFormValue } from "@/types/requests";

    /*
     * "Sheet" — what the citizen submitted, as one page with a softly folded corner.
     * Answers are strung along a thread (no boxes): quiet label, clear value. The
     * attachments are small pages of their own. As the sheet scrolls into view the
     * thread is drawn downward and each answer follows it in.
     */
    interface Props {
        formData: RequestFormValue[];
        /** Typed answers; when present they replace formData. */
        fields?: SubmittedField[];
        documents: RequestDocument[];
        onPreview: (doc: RequestDocument) => void;
    }
    const { formData, fields, documents, onPreview }: Props = $props();

    const extension = (fileName: string) => (fileName.split(".").pop() ?? "").toUpperCase().slice(0, 4);

    let seen = $state(false);
    function watch(node: Element) {
        if (typeof IntersectionObserver === "undefined") {
            seen = true;
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                seen = true;
                io.disconnect();
            },
            { threshold: 0.2 },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<div class="lift relative" class:is-seen={seen} use:watch>
    <div class="sheet rounded-card bg-surface-container px-5 pt-5 pb-5">
        {#if fields?.length}
            <h3 class="pe-10 text-label text-primary">معلومات الطلب</h3>
            <dl class="relative mt-4 flex flex-col gap-[18px] ps-6">
                <span class="thread" aria-hidden="true"></span>
                {#each fields as field, i (field.name)}
                    <div class="answer relative" style="--i:{Math.min(i, 12)}">
                        <span class="knot" aria-hidden="true"></span>
                        <dt class="text-caption text-on-surface-variant">{field.label}</dt>
                        <dd class="mt-0.5"><SubmittedValue {field} {onPreview} /></dd>
                    </div>
                {/each}
            </dl>
        {:else if formData.length}
            <h3 class="pe-10 text-label text-primary">المعلومات الشخصية</h3>
            <dl class="relative mt-4 flex flex-col gap-[18px] ps-6">
                <span class="thread" aria-hidden="true"></span>
                {#each formData as row, i (row.label)}
                    <div class="answer relative" style="--i:{i}">
                        <span class="knot" aria-hidden="true"></span>
                        <dt class="text-caption text-on-surface-variant">{row.label}</dt>
                        <dd class="mt-0.5 text-headline text-on-surface">{row.value}</dd>
                    </div>
                {/each}
            </dl>
        {/if}

        {#if documents.length}
            <h3 class="text-label text-primary {formData.length ? 'mt-8' : 'pe-10'}">المرفقات</h3>
            <ul class="mt-2">
                {#each documents as doc, i (doc.fileName)}
                    <li class="answer" style="--i:{formData.length + i}">
                        <button
                            type="button"
                            onclick={() => onPreview(doc)}
                            aria-label="عرض {doc.name}"
                            class="group flex w-full items-center gap-3.5 py-2 text-start"
                        >
                            <span class="page" aria-hidden="true">
                                <span class="lines"></span>
                                <span class="ext">{extension(doc.fileName)}</span>
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-headline text-on-surface line-clamp-2">{doc.name}</span>
                                <span class="block truncate text-caption text-on-surface-variant"
                                    ><bdi dir="ltr">{doc.fileName}</bdi></span
                                >
                            </span>
                            <span
                                class="inline-flex shrink-0 items-center gap-1.5 text-label text-secondary"
                                aria-hidden="true"
                            >
                                <AppIcon name="eye" size={18} /> عرض
                            </span>
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}
    </div>
    <span class="fold" aria-hidden="true"></span>
</div>

<style>
    .lift {
        --fold: 30px;
        filter: drop-shadow(0 1px 2px rgb(17 27 25 / 0.06)) drop-shadow(0 6px 16px rgb(17 27 25 / 0.05));
    }
    .sheet {
        clip-path: polygon(var(--fold) 0, 100% 0, 100% 100%, 0 100%, 0 var(--fold));
    }
    /* The folded corner, at the sheet's far (left) top. */
    .fold {
        position: absolute;
        left: 0;
        top: 0;
        width: var(--fold);
        height: var(--fold);
        border-bottom-right-radius: 8px;
        background: linear-gradient(
            135deg,
            transparent 50%,
            color-mix(in srgb, var(--color-primary) 26%, var(--color-surface-container)) 50%,
            var(--color-primary-container) 78%
        );
        transform-origin: bottom right;
        transform: scale(0.4);
        opacity: 0;
        transition:
            transform 700ms var(--ease-decelerate) 150ms,
            opacity 300ms linear 150ms;
    }
    .is-seen .fold {
        transform: none;
        opacity: 1;
    }
    .thread {
        position: absolute;
        right: 4px;
        top: 10px;
        bottom: 10px;
        width: 1.5px;
        border-radius: 1px;
        background: linear-gradient(to bottom, var(--color-secondary), var(--color-primary));
        opacity: 0.55;
        transform: scaleY(0);
        transform-origin: top;
        transition: transform 1200ms var(--ease-standard) 100ms;
    }
    .is-seen .thread {
        transform: none;
    }
    .knot {
        position: absolute;
        right: -23px;
        top: 5px;
        width: 8px;
        height: 8px;
        rotate: 45deg;
        border-radius: 2px;
        background: var(--color-secondary);
        box-shadow: 0 0 0 4px var(--color-surface-container);
    }
    .answer {
        opacity: 0;
        transform: translateY(8px);
        transition:
            opacity var(--duration-slow) var(--ease-standard) calc(150ms + var(--i) * 110ms),
            transform var(--duration-hero) var(--ease-decelerate) calc(150ms + var(--i) * 110ms);
    }
    .is-seen .answer {
        opacity: 1;
        transform: none;
    }
    /* A small page: folded corner, two text lines, its type. */
    .page {
        position: relative;
        flex-shrink: 0;
        width: 44px;
        height: 56px;
        border-radius: 8px;
        background: linear-gradient(
            135deg,
            color-mix(in srgb, var(--color-primary) 35%, var(--color-surface-container)) 9px,
            color-mix(in srgb, var(--color-primary-container) 55%, var(--color-surface-container)) 9px
        );
        clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px);
        transition: transform var(--duration-slow) var(--ease-spring);
    }
    .group:active .page {
        transform: translateY(-3px) rotate(-3deg);
    }
    .lines {
        position: absolute;
        right: 9px;
        top: 18px;
        width: 22px;
        height: 7px;
        border-block: 2px solid color-mix(in srgb, var(--color-primary) 40%, transparent);
    }
    .ext {
        position: absolute;
        inset-inline: 0;
        bottom: 7px;
        text-align: center;
        font-size: 10px;
        line-height: 12px;
        font-weight: 700;
        color: var(--color-primary);
    }
    @media (prefers-reduced-motion: reduce) {
        .fold,
        .thread,
        .answer,
        .page {
            transition: none;
        }
    }
</style>
