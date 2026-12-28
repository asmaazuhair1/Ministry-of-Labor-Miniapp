<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { lawIcon } from "../helpers";
    import type { LawDocument } from "@/types/content";

    /*
     * The document itself, drawn as a small folio beside its title: a sheet with a
     * folded corner resting on a second sheet, its lines ruled in one after another,
     * and a gold seal carrying the document's glyph stamped onto its foot.
     * Entrance, once: the title rises at once, so it can be read while the sheets
     * settle, the lines rule in, the seal is pressed on and a ring spreads from it. Afterwards the folio floats, a band
     * of light crosses the sheet, a caret blinks at the last line and the seal keeps a
     * slow pulse. Nothing moves under reduced motion.
     */
    interface Props {
        law: LawDocument;
    }
    const { law }: Props = $props();

    /** Widths of the ruled "text" lines, as a share of the line area. */
    const LINES = [100, 86, 94, 62];
</script>

<section class="ldh flex items-center gap-2.5 overflow-hidden p-3 text-start">
    <!-- The folio is drawn at full size and scaled down into a small slot beside the title. -->
    <div class="relative h-[5rem] w-14 shrink-0" aria-hidden="true">
        <div class="float absolute top-1/2 left-1/2 -mt-[5.25rem] -ml-[4.125rem] h-[10.5rem] w-[8.25rem] scale-[0.42]">
            <span class="glow absolute -inset-10 rounded-full"></span>
            <span class="back absolute inset-0 rounded-xl"></span>

            <span class="sheet absolute inset-0 overflow-hidden rounded-xl">
                <span class="fold absolute end-0 top-0 h-6 w-6"></span>
                <span class="sheen pointer-events-none absolute inset-y-0 w-1/2"></span>

                <span class="absolute inset-x-4 top-7 flex flex-col items-start gap-2.5">
                    <span class="line head h-1.5 w-[46%] rounded-full" style:animation-delay="380ms"></span>
                    {#each LINES as width, i (i)}
                        <span
                            class="line h-1 rounded-full"
                            style:width="{width}%"
                            style:animation-delay="{460 + i * 80}ms"
                        ></span>
                    {/each}
                    <span class="caret -mt-3.5 ms-[64%] h-2.5 w-0.5 rounded-full"></span>
                </span>
            </span>

            <span class="seal absolute -bottom-4 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center">
                <span class="ring absolute inset-0 rounded-full"></span>
                <span class="pulse absolute inset-0 rounded-full"></span>
                <span class="disc relative flex h-14 w-14 items-center justify-center rounded-full">
                    <AppIcon name={lawIcon(law.kind)} size={24} weight="fill" />
                </span>
            </span>
        </div>
    </div>

    <div class="flex min-w-0 flex-1 flex-col gap-2">
        <h1 class="title line-clamp-2 text-[16px] leading-[1.55] font-black text-on-surface" title={law.title}>
            {law.title}
        </h1>
    </div>
</section>

<style>
    .ldh {
        --ease: cubic-bezier(0.22, 1, 0.36, 1);
        border-radius: var(--radius-card);
        border: 1px solid color-mix(in srgb, var(--color-outline-variant) 70%, transparent);
        background: var(--color-surface-container);
        box-shadow: var(--shadow-soft);
    }

    .glow {
        background: radial-gradient(
            circle,
            color-mix(in srgb, var(--color-secondary-container) 70%, transparent) 0%,
            transparent 65%
        );
    }
    .back {
        border: 1px solid color-mix(in srgb, var(--color-outline-variant) 70%, transparent);
        background: var(--color-surface-container-high);
        rotate: -7deg;
        translate: 10px 4px;
        animation: back-in 620ms var(--ease) 80ms backwards;
    }
    .sheet {
        border: 1px solid color-mix(in srgb, var(--color-outline-variant) 70%, transparent);
        background: var(--color-surface-container);
        box-shadow: var(--shadow-soft);
        rotate: 2deg;
        animation: sheet-in 620ms var(--ease) backwards;
    }
    .fold {
        background: var(--color-surface-container-high);
        clip-path: polygon(0 0, 100% 100%, 0 100%);
        box-shadow: inset 1px -1px 0 var(--color-outline-variant);
    }
    :global([dir="ltr"]) .fold {
        clip-path: polygon(100% 0, 100% 100%, 0 100%);
    }
    .line {
        background: color-mix(in srgb, var(--color-outline-variant) 80%, transparent);
        transform-origin: right;
        animation: rule 520ms var(--ease) backwards;
    }
    .line.head {
        background: color-mix(in srgb, var(--color-secondary) 35%, var(--color-surface-container));
    }
    .caret {
        background: var(--color-secondary);
        opacity: 0;
        animation: caret 1.1s steps(1) 1.4s infinite;
    }

    .seal {
        animation: stamp 520ms cubic-bezier(0.34, 1.56, 0.64, 1) 820ms backwards;
    }
    .disc {
        color: var(--color-on-secondary);
        background: var(--color-secondary);
        border: 4px solid var(--color-surface-container);
        box-shadow: 0 8px 18px rgb(17 27 25 / 0.18);
    }
    .ring {
        border: 2px solid color-mix(in srgb, var(--color-secondary) 70%, transparent);
        opacity: 0;
        animation: ring 1100ms ease-out 1180ms;
    }
    .pulse {
        border: 1px solid color-mix(in srgb, var(--color-secondary) 50%, transparent);
        opacity: 0;
        animation: pulse 3.6s ease-out 2.6s infinite;
    }

    .title {
        animation: rise 500ms var(--ease) backwards;
    }

    .float {
        animation: float 5.5s ease-in-out 1.6s infinite;
    }
    /* Crosses from the inline start to the inline end; moved by translate, so it costs no layout. */
    .sheen {
        --way: -1;
        inset-inline-start: 0;
        background: linear-gradient(100deg, transparent 0%, rgb(255 255 255 / 0.7) 50%, transparent 100%);
        opacity: 0;
        animation: sheen 6s ease-in-out 2.2s infinite;
    }
    :global([dir="ltr"]) .sheen {
        --way: 1;
    }

    @keyframes float {
        50% {
            translate: 0 -5px;
        }
    }
    @keyframes sheen {
        0% {
            opacity: 0;
            translate: calc(var(--way) * -120%) 0;
        }
        10% {
            opacity: 1;
        }
        40% {
            opacity: 1;
            translate: calc(var(--way) * 220%) 0;
        }
        41%,
        100% {
            opacity: 0;
            translate: calc(var(--way) * 220%) 0;
        }
    }
    @keyframes caret {
        0% {
            opacity: 1;
        }
        50% {
            opacity: 0;
        }
    }
    @keyframes pulse {
        0% {
            opacity: 0.7;
            scale: 1;
        }
        60%,
        100% {
            opacity: 0;
            scale: 1.7;
        }
    }
    @keyframes sheet-in {
        from {
            opacity: 0;
            rotate: -4deg;
            translate: 0 14px;
        }
    }
    @keyframes back-in {
        from {
            opacity: 0;
            rotate: 0deg;
            translate: 0 14px;
        }
    }
    @keyframes rule {
        from {
            transform: scaleX(0);
        }
    }
    @keyframes stamp {
        from {
            opacity: 0;
            scale: 1.6;
        }
    }
    @keyframes ring {
        from {
            opacity: 0.8;
            scale: 1;
        }
        to {
            opacity: 0;
            scale: 1.8;
        }
    }
    @keyframes rise {
        from {
            opacity: 0;
            translate: 0 10px;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .back,
        .sheet,
        .line,
        .seal,
        .ring,
        .title,
        .float,
        .sheen,
        .caret,
        .pulse {
            animation: none;
        }
    }
</style>
