<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { formatArabicDate } from "@/utils/format.util";
    import { lawKindLabel, lawNumberLabel } from "../helpers";
    import type { LawDocument } from "@/types/content";

    /*
     * «تفاصيل الوثيقة»: the four facts checked before opening a legal document, as a
     * 2×2 grid of quiet tiles: a small tinted glyph, the label, then the value set
     * larger and heavier. Tiles rise in reading order; afterwards each glyph gives a
     * small nod in turn on a slow loop.
     */
    interface Props {
        law: LawDocument;
    }
    const { law }: Props = $props();

    const tiles = $derived([
        { key: "date", icon: "calendar", label: "تاريخ الإصدار", value: formatArabicDate(law.date), ltr: false },
        { key: "type", icon: "tag", label: "التصنيف", value: lawKindLabel(law.kind), ltr: false },
        { key: "size", icon: "file-text", label: "حجم الملف", value: law.fileSize ?? "—", ltr: true },
        { key: "number", icon: "hash", label: "رقم القانون", value: lawNumberLabel(law), ltr: false },
    ]);
</script>

<section aria-label="تفاصيل الوثيقة">
    <dl class="grid grid-cols-2 gap-3">
        {#each tiles as tile, i (tile.key)}
            <div class="tile flex flex-col gap-2.5 p-3.5" style:animation-delay="{1100 + i * 70}ms">
                <span
                    class="icon grid h-8 w-8 place-items-center rounded-full"
                    style:animation-delay="{2000 + i * 2000}ms"
                    aria-hidden="true"
                >
                    <AppIcon name={tile.icon} size={16} weight="duotone" />
                </span>
                <div class="flex flex-col gap-0.5">
                    <dt class="text-[11.5px] font-medium text-on-surface-variant">{tile.label}</dt>
                    <dd class="text-[14.5px] font-black text-on-surface tabular-nums">
                        {#if tile.ltr}<bdi dir="ltr">{tile.value}</bdi>{:else}{tile.value}{/if}
                    </dd>
                </div>
            </div>
        {/each}
    </dl>
</section>

<style>
    .tile {
        border-radius: var(--radius-card);
        border: 1px solid color-mix(in srgb, var(--color-outline-variant) 70%, transparent);
        background: var(--color-surface-container);
        animation: rise 480ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
    }
    .icon {
        color: var(--color-secondary);
        background: var(--color-secondary-container);
        animation: nod 8s ease-in-out infinite;
    }

    /* One small nod per glyph, 2s apart on an 8s loop, so two tiles never move at once. */
    @keyframes nod {
        0%,
        8%,
        100% {
            rotate: 0deg;
            scale: 1;
        }
        3% {
            rotate: -10deg;
            scale: 1.12;
        }
        6% {
            rotate: 6deg;
        }
    }
    @keyframes rise {
        from {
            opacity: 0;
            translate: 0 10px;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .tile,
        .icon {
            animation: none;
        }
    }
</style>
