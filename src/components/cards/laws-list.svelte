<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { downloadLaw } from "@/pages/laws/download";
    import { formatArabicDate } from "@/utils/format.util";
    import { reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import type { LawDocument } from "@/types/content";

    /*
     * Each law is a small sheet of paper: a folded corner, a few printed lines and
     * a gold tab carrying its number. Pressing the card lifts the sheet off its
     * twin behind it; the download arrow drops once into its tray when tapped.
     * The whole card opens the document; the download is its own action.
     */
    interface Props {
        laws: LawDocument[];
    }
    const { laws }: Props = $props();

    const NUMBER_RE = /\s*رقم\s*(\d+)\s*لسنة\s*(\d+)\s*/;

    function parse(law: LawDocument) {
        const match = law.title.match(NUMBER_RE);
        return {
            number: match?.[1],
            year: match?.[2],
            name: match ? law.title.replace(NUMBER_RE, " ").trim() : law.title,
        };
    }

    let dropped = $state<string | null>(null);
    function download(law: LawDocument) {
        haptic("light");
        dropped = null;
        requestAnimationFrame(() => (dropped = law.id));
        downloadLaw(law);
    }
</script>

<ul class="flex flex-col gap-3">
    {#each laws as law, i (law.id)}
        {@const info = parse(law)}
        {@const isLaw = law.kind === "law"}
        <li in:rise|global={{ delay: reducedMotion() ? 0 : stagger(i) }}>
            <article class="law relative flex items-center gap-3 p-3.5 pe-3 min-[360px]:gap-4">
                <!-- The sheet -->
                <span class="paper relative h-[72px] w-[58px] shrink-0" aria-hidden="true">
                    <span class="sheet back"></span>
                    <span class="sheet front">
                        <span class="fold"></span>
                        <span class="ink" style="--w: 70%"></span>
                        <span class="ink" style="--w: 52%"></span>
                        <span class="ink" style="--w: 62%"></span>
                    </span>
                    <span class="tab {isLaw ? '' : 'is-instruction'}">
                        {#if info.number}
                            <span class="tabular-nums">{info.number}</span>
                        {:else}
                            <AppIcon name={law.icon} size={14} weight="bold" />
                        {/if}
                    </span>
                </span>

                <!-- Name + meta -->
                <div class="min-w-0 flex-1">
                    <h3 class="text-[15px] leading-[24px] font-bold text-on-surface line-clamp-2">
                        <!-- Stretched link: the whole card opens the document. -->
                        <button
                            type="button"
                            onclick={() => go(`/laws/${law.id}`)}
                            class="text-start after:absolute after:inset-0 after:rounded-[20px] after:content-['']"
                            >{info.name}</button
                        >
                    </h3>
                    {#if info.number}
                        <span class="sr-only">رقم {info.number} لسنة {info.year}</span>
                    {/if}
                    <p class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-on-surface-muted">
                        <span class="kind {isLaw ? '' : 'is-instruction'}">{isLaw ? "قانون" : "تعليمات"}</span>
                        <span>{info.year ? `لسنة ${info.year}` : formatArabicDate(law.date)}</span>
                        {#if law.fileSize}
                            <span class="h-1 w-1 shrink-0 rounded-full bg-outline" aria-hidden="true"></span>
                            <bdi dir="ltr">{law.fileSize}</bdi>
                        {/if}
                    </p>
                </div>

                <!-- Download -->
                <button
                    type="button"
                    onclick={() => download(law)}
                    aria-label="تحميل {law.title}"
                    class="get pressable relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full"
                >
                    <span class="arrow {dropped === law.id ? 'is-dropping' : ''}">
                        <AppIcon name="download" size={20} weight="bold" />
                    </span>
                </button>
            </article>
        </li>
    {/each}
</ul>

<style>
    .law {
        border-radius: 20px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition:
            transform var(--duration-fast) var(--ease-standard),
            box-shadow var(--duration-base) var(--ease-standard);
    }
    .law:active {
        transform: scale(0.985);
    }

    /* ---------- The sheet ---------- */
    .sheet {
        position: absolute;
        inset: 0 4px 8px;
        border-radius: 8px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition: transform var(--duration-base) var(--ease-decelerate);
    }
    .back {
        background: var(--color-surface-container-high);
        transform: translate(-4px, 3px) rotate(-6deg);
        transform-origin: 30% 100%;
    }
    .front {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 18px 8px 0;
        box-shadow: 0 4px 10px rgb(17 27 25 / 0.06);
    }
    /* Press: the top sheet lifts, the one behind fans a little further. */
    .law:active .front {
        transform: translateY(-3px);
    }
    .law:active .back {
        transform: translate(-6px, 3px) rotate(-10deg);
    }
    .fold {
        position: absolute;
        top: -1px;
        left: -1px;
        width: 13px;
        height: 13px;
        background: linear-gradient(135deg, transparent 50%, var(--color-surface-container-high) 50%);
        border-bottom-right-radius: 3px;
    }
    .ink {
        height: 3px;
        width: var(--w);
        border-radius: 9px;
        background: var(--color-outline-variant);
    }
    .tab {
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        display: grid;
        place-items: center;
        min-width: 32px;
        height: 24px;
        padding: 0 7px;
        border-radius: 99px;
        background: var(--color-secondary);
        color: #fff;
        font-size: 13px;
        font-weight: 800;
        box-shadow:
            0 0 0 3px var(--color-surface-container),
            0 4px 10px color-mix(in srgb, var(--color-secondary) 35%, transparent);
    }
    .tab.is-instruction {
        background: var(--color-primary);
        box-shadow:
            0 0 0 3px var(--color-surface-container),
            0 4px 10px color-mix(in srgb, var(--color-primary) 30%, transparent);
    }

    /* ---------- Meta ---------- */
    .kind {
        padding: 1px 8px;
        border-radius: 99px;
        font-weight: 700;
        background: var(--color-secondary-container);
        color: color-mix(in srgb, var(--color-secondary) 70%, black);
    }
    .kind.is-instruction {
        background: var(--color-primary-container);
        color: var(--color-primary);
    }

    /* ---------- Download ---------- */
    .get {
        border: 1px solid color-mix(in srgb, var(--color-primary) 25%, var(--color-outline-variant));
        color: var(--color-primary);
        background: var(--color-surface-container);
        transition: background-color var(--duration-fast) var(--ease-standard);
    }
    .get:active {
        background: var(--color-primary-container);
    }
    .arrow {
        display: grid;
    }
    .arrow.is-dropping {
        animation: drop 520ms var(--ease-standard);
    }
    @keyframes drop {
        0% {
            transform: none;
        }
        35% {
            transform: translateY(5px) scaleY(0.88);
        }
        70% {
            transform: translateY(-2px);
        }
        100% {
            transform: none;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .law,
        .sheet {
            transition: none;
        }
        .arrow.is-dropping {
            animation: none;
        }
    }
</style>
