<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { downloadLaw } from "@/pages/laws/download";
    import { lawIcon } from "@/pages/laws/helpers";
    import { formatArabicDate } from "@/utils/format.util";
    import { go } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import type { LawDocument } from "@/types/content";

    /*
     * Each law is one entry in the ministry's register, the same card on Home and on
     * the laws page. Two zones: the entry row (an embossed gold seal, the title and the
     * date) opens the document; the action band recessed under it downloads the file,
     * with a wash filling from the reading start and a stamp ring pressed from its plate.
     */
    interface Props {
        laws: LawDocument[];
    }
    const { laws }: Props = $props();

    let stamped = $state<string | null>(null);
    let timer: ReturnType<typeof setTimeout> | undefined;

    function download(law: LawDocument) {
        haptic("light");
        clearTimeout(timer);
        stamped = law.id;
        timer = setTimeout(() => (stamped = null), 550);
        downloadLaw(law);
    }

    $effect(() => () => clearTimeout(timer));
</script>

<ul class="flex flex-col gap-4">
    {#each laws as law, i (law.id)}
        <li>
            <article class="lc relative overflow-hidden" style:--lc-delay="{i * 70}ms">
                <button type="button" class="relative block w-full text-start" onclick={() => go(`/laws/${law.id}`)}>
                    <span class="relative flex items-center gap-3.5 px-4 py-4">
                        <span class="seal relative grid h-10 w-10 shrink-0 place-items-center rounded-[10px]">
                            <AppIcon name={lawIcon(law.kind)} size={24} weight="duotone" />
                        </span>
                        <span class="relative flex min-w-0 flex-1 flex-col">
                            <span class="text-[15px] leading-snug font-black text-on-surface">{law.title}</span>
                            <span
                                class="mt-1.5 inline-flex w-fit items-center gap-1 text-[10.5px] font-bold text-on-surface-variant"
                            >
                                <AppIcon name="calendar" size={12} weight="bold" />
                                {formatArabicDate(law.date)}
                            </span>
                        </span>
                    </span>
                </button>

                <div class="action relative flex items-center">
                    <button
                        type="button"
                        class="press relative flex min-w-0 flex-1 items-center gap-2.5 px-4 py-3 text-start"
                        aria-label="تحميل المستند: {law.title}"
                        onclick={() => download(law)}
                    >
                        <span class="wash pointer-events-none absolute inset-0" aria-hidden="true"></span>
                        <span class="plate relative grid h-7 w-7 shrink-0 place-items-center rounded-lg">
                            <span class="relative z-10 flex"><AppIcon name="download" size={16} weight="bold" /></span>
                            {#if stamped === law.id}
                                <span class="pulse absolute inset-0 rounded-lg" aria-hidden="true"></span>
                            {/if}
                        </span>
                        <span class="relative text-[13px] font-bold text-on-surface">تحميل المستند</span>
                    </button>
                </div>
            </article>
        </li>
    {/each}
</ul>

<style>
    .lc {
        border-radius: var(--radius-card);
        border: 1px solid color-mix(in srgb, var(--color-outline-variant) 60%, transparent);
        background: var(--color-surface-container);
        box-shadow: var(--shadow-soft);
        animation: lc-in 420ms cubic-bezier(0.16, 1, 0.3, 1) var(--lc-delay) backwards;
    }

    /* Embossed seal plate: a gold hairline and a lit top edge, struck into the card. */
    .seal {
        color: var(--color-secondary);
        background: color-mix(in srgb, var(--color-secondary) 9%, var(--color-surface-container));
        box-shadow:
            inset 0 0 0 1px color-mix(in srgb, var(--color-secondary) 28%, transparent),
            inset 0 1px 0 rgb(255 255 255 / 0.55);
        animation: lc-seal 460ms cubic-bezier(0.16, 1, 0.3, 1) calc(var(--lc-delay) + 180ms) backwards;
    }

    /* Recessed continuation of the card, not a control sitting on it. */
    .action {
        background: color-mix(in srgb, var(--color-surface-container-high) 45%, transparent);
    }
    .action::before {
        content: "";
        position: absolute;
        inset-inline: 0;
        top: 0;
        height: 1px;
        background: var(--color-outline-variant);
    }

    /* The press wash fills from the reading start. */
    .wash {
        background: color-mix(in srgb, var(--color-secondary) 22%, transparent);
        transform: scaleX(0);
        transform-origin: right;
        transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    :global([dir="ltr"]) .wash {
        transform-origin: left;
    }
    .press:active .wash {
        transform: scaleX(1);
    }

    .plate {
        color: var(--color-secondary);
        background: color-mix(in srgb, var(--color-secondary) 12%, var(--color-surface-container));
        box-shadow:
            inset 0 0 0 1px color-mix(in srgb, var(--color-secondary) 34%, transparent),
            inset 0 1px 0 rgb(255 255 255 / 0.6);
        transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .press:active .plate {
        transform: translateY(1px) scale(0.94);
    }

    /* The stamp press: a ring radiating out of the plate. */
    .pulse {
        border: 1.5px solid var(--color-secondary);
        animation: lc-pulse 550ms ease-out forwards;
    }

    @keyframes lc-in {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
    }
    @keyframes lc-seal {
        from {
            opacity: 0;
            transform: scale(0.82);
        }
    }
    @keyframes lc-pulse {
        from {
            opacity: 0.5;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(2.1);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .lc,
        .seal,
        .pulse {
            animation: none;
        }
        .wash,
        .plate {
            transition: none;
        }
    }
</style>
