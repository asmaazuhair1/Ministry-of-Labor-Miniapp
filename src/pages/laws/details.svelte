<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { getLawById } from "@/pages/home/service";
    import { downloadLaw } from "./download";
    import { formatArabicDate } from "@/utils/format.util";
    import { rise, stagger } from "@/utils/motion";
    import { goReplace } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import type { LawDocument } from "@/types/content";

    /*
     * A law, presented as the paper it is. The sheets land and fan apart, the
     * printed lines write themselves in, then the gavel seal is pressed onto the
     * page with one tap. The facts follow as four quiet tiles and one download.
     */
    interface Props {
        params?: { lawId?: string };
    }
    const { params }: Props = $props();

    const query = createQuery<LawDocument | null>({
        key: "law-details",
        fetcher: () => getLawById(params?.lawId ?? ""),
    });
    const law = $derived(query.data ?? null);

    const NUMBER_RE = /رقم\s*(\d+)\s*لسنة\s*(\d+)/;
    const YEAR_RE = /لسنة\s*(\d+)/;
    const info = $derived.by(() => {
        if (!law) return null;
        const n = law.title.match(NUMBER_RE);
        const y = law.title.match(YEAR_RE);
        return {
            kindLabel: law.kind === "law" ? "قانون" : "تعليمات",
            year: n?.[2] ?? y?.[1],
            number: n ? `${n[1]} لسنة ${n[2]}` : "—",
        };
    });
    const facts = $derived(
        law && info
            ? [
                  { icon: "calendar", label: "تاريخ الإصدار", value: formatArabicDate(law.date), ltr: false },
                  { icon: "tag", label: "التصنيف", value: info.kindLabel, ltr: false },
                  { icon: "file-text", label: "حجم الملف", value: law.fileSize ?? "—", ltr: true },
                  { icon: "hash", label: "رقم القانون", value: info.number, ltr: false },
              ]
            : [],
    );

    function download() {
        if (!law) return;
        haptic("light");
        downloadLaw(law);
    }
</script>

{#if query.isLoading}
    <div class="flex flex-col items-center gap-4 px-gutter pt-8">
        <Skeleton class="h-[200px] w-[180px]" />
        <Skeleton class="h-7 w-40" />
        <Skeleton class="h-14 w-64" />
        <div class="grid w-full grid-cols-2 gap-3">
            {#each Array(4) as _, i (i)}<Skeleton class="h-[112px] rounded-card" />{/each}
        </div>
    </div>
{:else if !law || !info}
    <EmptyState
        icon="scales"
        title="الوثيقة غير موجودة"
        description="تعذّر العثور على هذه الوثيقة."
        actionLabel="العودة إلى القوانين"
        onAction={() => goReplace("/laws")}
    />
{:else}
    <div class="px-gutter pt-6 pb-10">
        <!-- The paper -->
        <div class="stage relative mx-auto h-[214px] w-[200px]" aria-hidden="true">
            <span class="sheet back"></span>
            <span class="sheet front">
                <span class="fold"></span>
                <span class="line gold" style="--w: 34%; --d: 0"></span>
                <span class="line" style="--w: 78%; --d: 1"></span>
                <span class="line" style="--w: 66%; --d: 2"></span>
                <span class="line" style="--w: 74%; --d: 3"></span>
                <span class="line short" style="--w: 52%; --d: 4"><i></i></span>
            </span>
            <span class="seal">
                <span class="halo"></span>
                <span class="disc"><AppIcon name="gavel" size={28} weight="fill" /></span>
            </span>
        </div>

        <!-- Name -->
        <div class="mt-5 flex justify-center gap-2" in:rise={{ delay: stagger(4) }}>
            <span class="chip kind">{info.kindLabel}</span>
            {#if info.year}
                <span class="chip">لسنة {info.year}</span>
            {/if}
        </div>
        <h1
            class="mx-auto mt-4 max-w-[19rem] text-center text-[20px] leading-[32px] font-bold text-on-surface text-balance"
            in:rise={{ delay: stagger(5) }}
        >
            {law.title}
        </h1>

        <!-- Facts -->
        <ul class="mt-7 grid grid-cols-2 gap-3">
            {#each facts as fact, i (fact.label)}
                <li class="tile" in:rise={{ delay: stagger(6 + i) }}>
                    <span class="grid h-10 w-10 place-items-center rounded-full bg-secondary-container text-secondary">
                        <AppIcon name={fact.icon} size={20} />
                    </span>
                    <span class="mt-4 block text-caption text-on-surface-variant">{fact.label}</span>
                    <span class="mt-1 block text-[15px] leading-[24px] font-bold text-on-surface">
                        {#if fact.ltr}<bdi dir="ltr">{fact.value}</bdi>{:else}{fact.value}{/if}
                    </span>
                </li>
            {/each}
        </ul>

        <!-- The file -->
        <section class="file mt-3 p-4" in:rise={{ delay: stagger(10) }}>
            <div class="flex items-center gap-3.5">
                <span class="pdf" aria-hidden="true">PDF</span>
                <div class="min-w-0 flex-1">
                    <p class="text-label text-on-surface line-clamp-2">{law.title}</p>
                    <p class="mt-0.5 text-caption text-on-surface-muted" dir="ltr">
                        <span dir="rtl">PDF · {law.fileSize ?? ""}</span>
                    </p>
                </div>
            </div>
            <button
                type="button"
                onclick={download}
                class="pressable mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-[16px] bg-primary text-[16px] font-bold text-on-primary shadow-[0_8px_20px_color-mix(in_srgb,var(--color-primary)_28%,transparent)]"
            >
                <AppIcon name="download" size={22} weight="bold" /> تحميل PDF
            </button>
        </section>
    </div>
{/if}

<style>
    /* ---------- The paper ---------- */
    .sheet {
        position: absolute;
        inset: 0 14px 20px 14px;
        border-radius: 14px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
    }
    .back {
        background: var(--color-surface-container-high);
        transform-origin: 30% 100%;
        animation: fan-back 900ms var(--ease-decelerate) 200ms both;
    }
    .front {
        box-shadow: 0 14px 30px rgb(17 27 25 / 0.08);
        padding: 46px 22px 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
        overflow: hidden;
        transform-origin: 50% 100%;
        animation: land 700ms var(--ease-decelerate) both;
    }
    /* Dog-eared top-left corner. */
    .fold {
        position: absolute;
        top: -1px;
        left: -1px;
        width: 34px;
        height: 34px;
        background: linear-gradient(135deg, transparent 50%, var(--color-surface-container-high) 50%);
        border-bottom-right-radius: 8px;
        box-shadow: 2px 2px 4px rgb(17 27 25 / 0.06);
    }
    .line {
        position: relative;
        height: 6px;
        width: var(--w);
        border-radius: 99px;
        background: var(--color-outline-variant);
        transform-origin: right center;
        animation: write 520ms var(--ease-decelerate) calc(520ms + var(--d) * 110ms) both;
    }
    .line.gold {
        background: color-mix(in srgb, var(--color-secondary) 35%, var(--color-surface-container));
    }
    /* A caret stands where the writing stopped. */
    .line.short i {
        position: absolute;
        inset-inline-end: -10px;
        top: -4px;
        width: 3px;
        height: 14px;
        border-radius: 2px;
        background: var(--color-secondary);
        animation:
            caret-in 1ms linear 1200ms both,
            blink 1.1s steps(2, jump-none) 1200ms infinite;
    }

    /* ---------- The seal ---------- */
    .seal {
        position: absolute;
        left: 50%;
        bottom: 0;
        width: 84px;
        height: 84px;
        margin-left: -42px;
        display: grid;
        place-items: center;
    }
    .disc {
        position: relative;
        z-index: 1;
        display: grid;
        place-items: center;
        width: 76px;
        height: 76px;
        border-radius: 50%;
        background: var(--color-secondary);
        color: var(--color-on-primary);
        box-shadow:
            0 0 0 6px var(--color-surface-container),
            0 10px 24px color-mix(in srgb, var(--color-secondary) 35%, transparent);
        animation: press 640ms var(--ease-spring) 1050ms both;
    }
    .disc :global(svg) {
        transform-origin: 70% 70%;
        animation: tap 520ms var(--ease-standard) 1550ms both;
    }
    .halo {
        position: absolute;
        inset: -18px;
        border-radius: 50%;
        border: 1px solid rgb(17 27 25 / 0.06);
        background: radial-gradient(
            circle,
            color-mix(in srgb, var(--color-surface) 70%, transparent) 55%,
            rgb(17 27 25 / 0.025)
        );
        animation: halo 900ms var(--ease-decelerate) 1250ms both;
    }

    /* ---------- Name + facts ---------- */
    .chip {
        display: inline-flex;
        align-items: center;
        height: 34px;
        padding: 0 14px;
        border-radius: 99px;
        font-size: 14px;
        font-weight: 700;
        background: var(--color-surface-container-high);
        color: var(--color-on-surface-variant);
    }
    .chip.kind {
        border: 1px solid color-mix(in srgb, var(--color-secondary) 45%, transparent);
        background: var(--color-secondary-container);
        color: color-mix(in srgb, var(--color-secondary) 70%, black);
    }
    .tile {
        padding: 16px;
        border-radius: 20px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
    }
    .file {
        border-radius: 22px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
    }
    .pdf {
        display: grid;
        place-items: end center;
        width: 52px;
        height: 62px;
        flex-shrink: 0;
        padding-bottom: 9px;
        border-radius: 10px;
        border: 1px solid color-mix(in srgb, var(--color-secondary) 40%, transparent);
        background: color-mix(in srgb, var(--color-secondary-container) 45%, var(--color-surface-container));
        color: color-mix(in srgb, var(--color-secondary) 70%, black);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.04em;
    }

    /* ---------- Motion ---------- */
    @keyframes land {
        from {
            opacity: 0;
            transform: translateY(26px) scale(0.94);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }
    @keyframes fan-back {
        from {
            opacity: 0;
            transform: translateY(20px) rotate(0deg);
        }
        to {
            opacity: 1;
            transform: translate(-10px, 6px) rotate(-7deg);
        }
    }
    @keyframes write {
        from {
            transform: scaleX(0);
        }
        to {
            transform: scaleX(1);
        }
    }
    @keyframes caret-in {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
    @keyframes blink {
        50% {
            opacity: 0;
        }
    }
    @keyframes press {
        0% {
            opacity: 0;
            transform: translateY(-28px) scale(1.25);
        }
        60% {
            opacity: 1;
            transform: translateY(0) scale(0.94);
        }
        100% {
            transform: none;
        }
    }
    @keyframes tap {
        0%,
        100% {
            transform: none;
        }
        40% {
            transform: rotate(-24deg);
        }
        70% {
            transform: rotate(6deg);
        }
    }
    @keyframes halo {
        from {
            opacity: 0;
            transform: scale(0.6);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .back,
        .front,
        .line,
        .line.short i,
        .disc,
        .disc :global(svg),
        .halo {
            animation: none;
        }
        .back {
            transform: translate(-10px, 6px) rotate(-7deg);
        }
    }
</style>
