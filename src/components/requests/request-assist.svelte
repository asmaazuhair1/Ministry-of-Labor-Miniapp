<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";

    /*
     * What a citizen may still need on a request, each told by a small scene.
     * Edit: a pen wipes the wrong line off the form, writes it again, and it is ticked.
     * Help: a question arrives, the team types, and the answer is there.
     * Cancel: the form slides back into its folder, and the folder is crossed. It sits
     * last and alone, and is only there until the fees are paid.
     * The scenes take turns (half a cycle apart) and rest between. The rule about the
     * audit stage is a margin note tied to the edit card by a gold thread, since it
     * only speaks about editing. Without motion each scene shows its happy ending.
     */
    interface Props {
        /** The request is still open, so its data can be changed. */
        canEdit: boolean;
        onEdit: () => void;
        onHelp: () => void;
        /** Not paid yet, so it can still be withdrawn. */
        canCancel?: boolean;
        onCancel?: () => void;
    }
    const { canEdit, onEdit, onHelp, canCancel = false, onCancel }: Props = $props();

    let seen = $state(false);
    function watch(node: HTMLElement) {
        if (typeof IntersectionObserver === "undefined") {
            seen = true;
            return;
        }
        const io = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), { threshold: 0.2 });
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<section use:watch class="assist" class:is-seen={seen} aria-label="خيارات الطلب">
    <div class="grid gap-3 {canEdit ? 'grid-cols-2' : ''}">
        {#if canEdit}
            <button type="button" onclick={onEdit} class="tile pressable">
                <span class="scene bg-secondary-container/60" aria-hidden="true">
                    <svg viewBox="0 0 160 108" fill="none" class="h-full w-full">
                        <g transform="rotate(-5 80 58)">
                            <rect class="sheet-back" x="51" y="20" width="66" height="84" rx="7" />
                            <rect class="sheet" x="46" y="16" width="66" height="84" rx="7" />
                            <path class="ink" d="M100 32 H76" />
                            <path class="ink faint" d="M100 44 H58" />
                            <path class="wrong" d="M100 58 H62" pathLength="1" />
                            <path class="right" d="M100 58 H62" pathLength="1" />
                            <path class="ink faint" d="M100 72 H58" />
                            <path class="ink faint" d="M100 84 H80" />
                            <g class="pen">
                                <path class="pen-body" d="M0 0 L2.5 -9 L22 -28.5 A4.6 4.6 0 0 1 28.5 -22 L9 -2.5 Z" />
                                <path class="pen-tip" d="M0 0 L2.5 -9 L9 -2.5 Z" />
                            </g>
                        </g>
                        <g class="tick">
                            <circle cx="47" cy="90" r="10" />
                            <path d="M42.5 90.5 L45.8 93.8 L51.8 87" />
                        </g>
                    </svg>
                </span>
                <span class="words">
                    <span class="flex items-center justify-between gap-1 whitespace-nowrap">
                        <span class="text-headline text-on-surface">تحديث الطلب</span>
                        <AppIcon name="arrow-left" size={16} weight="bold" class="arrow shrink-0 text-secondary" />
                    </span>
                    <span class="mt-0.5 block text-caption text-on-surface-variant">تعديل البيانات المقدمة</span>
                </span>
            </button>
        {/if}

        <button type="button" onclick={onHelp} class="tile pressable" class:wide={!canEdit}>
            <span class="scene bg-primary-container/60" aria-hidden="true">
                <span class="stage">
                    <span class="ask">؟</span>
                    <span class="reply">
                        <span class="dots"><i></i><i></i><i></i></span>
                        <span class="lines"><i></i><i></i></span>
                    </span>
                    <span class="agent">
                        <span class="halo"></span>
                        <AppIcon name="headset" size={18} weight="bold" />
                    </span>
                </span>
            </span>
            <span class="words">
                <span class="flex items-center justify-between gap-1 whitespace-nowrap">
                    <span class="text-headline text-on-surface">تواجه مشكلة؟</span>
                    <AppIcon name="arrow-left" size={16} weight="bold" class="arrow shrink-0 text-primary" />
                </span>
                <span class="mt-0.5 block text-caption text-on-surface-variant">فريق الدعم جاهز على مدار الساعة</span>
            </span>
        </button>
    </div>

    {#if canEdit}
        <!-- A margin note on the edit card -->
        <div class="flex items-start gap-2.5 ps-5">
            <svg class="thread shrink-0" width="22" height="36" viewBox="0 0 22 36" fill="none" aria-hidden="true">
                <path d="M19 0 V14 C19 22 14 25 5 25" pathLength="1" />
                <circle cx="4" cy="25" r="3" />
            </svg>
            <p class="note pt-3.5 text-[13px] leading-[22px] text-on-surface-variant">
                إذا كانت معلومات طلبك غير صحيحة، يمكنك تحديثها من
                <span class="font-bold text-on-surface">«تحديث الطلب»</span> قبل انتهاء مرحلة التدقيق.
            </p>
        </div>
    {/if}

    {#if canCancel}
        <button type="button" onclick={onCancel} class="tile wide pressable mt-4">
            <span class="scene short bg-danger-container/45" aria-hidden="true">
                <svg viewBox="0 0 160 108" fill="none" class="h-full w-full">
                    <path
                        class="folder-back"
                        d="M42 46a6 6 0 0 1 6-6h18l7 8h39a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6z"
                    />
                    <g class="slip">
                        <rect class="slip-paper" x="52" y="12" width="56" height="60" rx="6" />
                        <path class="ink" d="M98 25H78" />
                        <path class="ink faint" d="M98 36H62M98 47H62M98 58H74" />
                    </g>
                    <rect class="folder" x="37" y="60" width="86" height="40" rx="8" />
                    <g class="cross">
                        <circle cx="44" cy="94" r="10" />
                        <path d="M40.5 90.5l7 7M47.5 90.5l-7 7" />
                    </g>
                </svg>
            </span>
            <span class="words">
                <span class="flex items-center justify-between gap-1 whitespace-nowrap">
                    <span class="text-headline text-danger">إلغاء الطلب</span>
                    <AppIcon name="arrow-left" size={16} weight="bold" class="arrow shrink-0 text-danger" />
                </span>
                <span class="mt-0.5 block text-caption text-on-surface-variant"
                    >لا تريد إكمال هذا الطلب؟ يمكنك إلغاؤه قبل الدفع، ولن تتم معالجته.</span
                >
            </span>
        </button>
    {/if}
</section>

<style>
    .assist {
        --cycle: 8s;
    }
    .tile {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: var(--radius-card);
        background: var(--color-surface-container);
        box-shadow: 0 6px 20px color-mix(in srgb, var(--color-primary) 8%, transparent);
        text-align: start;
    }
    .scene {
        display: block;
        position: relative;
        width: 100%;
        height: 116px;
        overflow: hidden;
    }
    .words {
        display: block;
        width: 100%;
        padding: 12px 12px 14px;
    }
    .tile :global(.arrow) {
        transition: transform var(--duration-base) var(--ease-spring);
    }
    .tile:active :global(.arrow) {
        transform: translateX(-5px);
    }
    /* Alone on the row, the scene moves beside the words. */
    .wide {
        flex-direction: row-reverse;
        align-items: center;
    }
    .wide .scene {
        flex: 0 0 44%;
    }

    /* ---------- Edit: wipe, rewrite, tick ---------- */
    .sheet {
        fill: var(--color-surface-container);
        stroke: color-mix(in srgb, var(--color-secondary) 35%, transparent);
    }
    .sheet-back {
        fill: color-mix(in srgb, var(--color-secondary) 28%, transparent);
    }
    .ink,
    .wrong,
    .right {
        stroke-width: 4;
        stroke-linecap: round;
    }
    .ink {
        stroke: var(--color-outline);
    }
    .faint {
        stroke: var(--color-surface-container-highest);
    }
    .wrong {
        stroke: color-mix(in srgb, var(--color-danger) 55%, var(--color-surface-container));
        stroke-dasharray: 1 1.5;
        opacity: 0;
    }
    .right {
        stroke: var(--color-secondary);
        stroke-dasharray: 1 1.5;
    }
    .pen {
        transform: translate(70px, 66px);
    }
    .pen-body {
        fill: var(--color-secondary);
    }
    .pen-tip {
        fill: var(--color-on-surface);
    }
    .tick {
        transform-box: fill-box;
        transform-origin: center;
    }
    .tick circle {
        fill: var(--color-primary);
        stroke: var(--color-surface-container);
        stroke-width: 2;
    }
    .tick path {
        stroke: white;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    /* ---------- Help: question, typing, answer ---------- */
    .stage {
        position: absolute;
        inset: 0;
        width: min(144px, 100%);
        margin-inline: auto;
    }
    .ask {
        position: absolute;
        top: 16px;
        right: 8px;
        display: grid;
        place-items: center;
        width: 42px;
        height: 34px;
        border-radius: 12px 12px 3px 12px;
        background: var(--color-surface-container);
        color: var(--color-primary);
        font-size: 18px;
        font-weight: 800;
        transform-origin: bottom right;
    }
    .reply {
        position: absolute;
        top: 58px;
        left: 48px;
        display: grid;
        align-items: center;
        width: 66px;
        height: 38px;
        padding-inline: 12px;
        border-radius: 12px 12px 12px 3px;
        background: var(--color-primary);
        transform-origin: bottom left;
    }
    .dots,
    .lines {
        grid-area: 1 / 1;
        display: flex;
    }
    .dots {
        justify-content: center;
        gap: 5px;
        opacity: 0;
    }
    .dots i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: white;
    }
    .lines {
        flex-direction: column;
        gap: 6px;
    }
    .lines i {
        height: 4px;
        border-radius: 2px;
        background: white;
        transform-origin: right;
    }
    .lines i:last-child {
        width: 60%;
        opacity: 0.7;
    }
    .agent {
        position: absolute;
        top: 64px;
        left: 8px;
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: var(--color-surface-container);
        color: var(--color-primary);
    }
    .halo {
        position: absolute;
        inset: 0;
        border: 1.5px solid var(--color-primary);
        border-radius: 50%;
        opacity: 0;
    }

    /* ---------- Cancel: back into the folder, crossed ---------- */
    .short {
        height: 104px;
    }
    .folder-back {
        fill: color-mix(in srgb, var(--color-danger) 26%, var(--color-surface-container));
    }
    .folder {
        fill: color-mix(in srgb, var(--color-danger) 12%, var(--color-surface-container));
        stroke: color-mix(in srgb, var(--color-danger) 32%, var(--color-surface-container));
    }
    .slip {
        transform: translateY(24px);
    }
    .slip-paper {
        fill: var(--color-surface-container);
        stroke: color-mix(in srgb, var(--color-danger) 22%, var(--color-surface-container));
    }
    .cross {
        transform-box: fill-box;
        transform-origin: center;
    }
    .cross circle {
        fill: var(--color-danger);
        stroke: var(--color-surface-container);
        stroke-width: 2;
    }
    .cross path {
        stroke: white;
        stroke-width: 2.2;
        stroke-linecap: round;
    }

    /* ---------- The note ---------- */
    .thread path {
        stroke: var(--color-secondary);
        stroke-width: 1.5;
        stroke-dasharray: 1;
    }
    .thread circle {
        fill: var(--color-secondary);
    }

    @media (prefers-reduced-motion: no-preference) {
        .is-seen .wrong {
            animation: wrong var(--cycle) var(--ease-standard) infinite;
        }
        .is-seen .right {
            animation: right var(--cycle) linear infinite;
        }
        .is-seen .pen {
            animation: pen var(--cycle) linear infinite;
        }
        .is-seen .tick {
            animation: tick var(--cycle) linear infinite;
        }
        /* Half a cycle later, so only one scene speaks at a time. */
        .is-seen .ask,
        .is-seen .reply,
        .is-seen .dots,
        .is-seen .lines i,
        .is-seen .halo {
            animation-duration: var(--cycle);
            animation-delay: calc(var(--cycle) / -2);
            animation-iteration-count: infinite;
            animation-timing-function: ease-out;
        }
        .is-seen .ask {
            animation-name: ask;
        }
        .is-seen .reply {
            animation-name: reply;
        }
        .is-seen .dots {
            animation-name: typing;
        }
        .is-seen .lines i {
            animation-name: answer;
        }
        .is-seen .halo {
            animation-name: halo;
        }
        .is-seen .dots i {
            animation: hop 900ms ease-in-out infinite;
        }
        .dots i:nth-child(2) {
            animation-delay: 140ms !important;
        }
        .dots i:nth-child(3) {
            animation-delay: 280ms !important;
        }
        .is-seen .slip {
            animation: withdraw var(--cycle) linear calc(var(--cycle) / -4) infinite;
        }
        .is-seen .cross {
            animation: cross var(--cycle) linear calc(var(--cycle) / -4) infinite;
        }
        .thread path {
            stroke-dashoffset: 1;
        }
        .thread circle,
        .note {
            opacity: 0;
        }
        .is-seen .thread path {
            animation: thread 900ms var(--ease-standard) 500ms forwards;
        }
        .is-seen .thread circle {
            animation: appear 300ms ease-out 1250ms forwards;
        }
        .is-seen .note {
            animation: appear 700ms ease-out 1200ms forwards;
        }
    }

    @keyframes wrong {
        0%,
        10% {
            opacity: 1;
            stroke-dashoffset: 0;
        }
        28% {
            opacity: 1;
            stroke-dashoffset: -1;
        }
        29%,
        94% {
            opacity: 0;
            stroke-dashoffset: -1;
        }
        95% {
            opacity: 0;
            stroke-dashoffset: 0;
        }
        100% {
            opacity: 1;
            stroke-dashoffset: 0;
        }
    }
    @keyframes right {
        0%,
        34% {
            opacity: 0;
            stroke-dashoffset: 1;
        }
        35% {
            opacity: 1;
            stroke-dashoffset: 1;
            animation-timing-function: ease-in-out;
        }
        52%,
        92% {
            opacity: 1;
            stroke-dashoffset: 0;
        }
        97%,
        100% {
            opacity: 0;
            stroke-dashoffset: 0;
        }
    }
    @keyframes pen {
        0%,
        4% {
            transform: translate(112px, 70px);
            animation-timing-function: ease-in-out;
        }
        10% {
            transform: translate(100px, 58px);
            animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
        }
        28% {
            transform: translate(62px, 58px);
            animation-timing-function: ease-in-out;
        }
        35% {
            transform: translate(100px, 58px);
            animation-timing-function: ease-in-out;
        }
        52% {
            transform: translate(62px, 58px);
            animation-timing-function: ease-in-out;
        }
        60%,
        100% {
            transform: translate(112px, 70px);
        }
    }
    @keyframes tick {
        0%,
        56% {
            opacity: 0;
            transform: scale(0.4);
            animation-timing-function: cubic-bezier(0.34, 1.3, 0.64, 1);
        }
        62%,
        92% {
            opacity: 1;
            transform: scale(1);
        }
        97%,
        100% {
            opacity: 0;
            transform: scale(1);
        }
    }
    @keyframes withdraw {
        0%,
        12% {
            transform: none;
            animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
        }
        30%,
        88% {
            transform: translateY(24px);
            animation-timing-function: ease-in-out;
        }
        98%,
        100% {
            transform: none;
        }
    }
    @keyframes cross {
        0%,
        27% {
            opacity: 0;
            transform: scale(0.4);
            animation-timing-function: cubic-bezier(0.34, 1.3, 0.64, 1);
        }
        33%,
        86% {
            opacity: 1;
            transform: scale(1);
        }
        91%,
        100% {
            opacity: 0;
            transform: scale(1);
        }
    }
    @keyframes ask {
        0%,
        4% {
            opacity: 0;
            transform: translateY(8px) scale(0.7);
        }
        10%,
        92% {
            opacity: 1;
            transform: none;
        }
        98%,
        100% {
            opacity: 0;
            transform: none;
        }
    }
    @keyframes reply {
        0%,
        24% {
            opacity: 0;
            transform: translateY(8px) scale(0.7);
        }
        30%,
        92% {
            opacity: 1;
            transform: none;
        }
        98%,
        100% {
            opacity: 0;
            transform: none;
        }
    }
    @keyframes typing {
        0%,
        26% {
            opacity: 0;
        }
        30%,
        48% {
            opacity: 1;
        }
        52%,
        100% {
            opacity: 0;
        }
    }
    @keyframes answer {
        0%,
        50% {
            transform: scaleX(0);
        }
        62%,
        100% {
            transform: scaleX(1);
        }
    }
    @keyframes halo {
        0%,
        12% {
            opacity: 0;
            transform: scale(1);
        }
        15% {
            opacity: 0.6;
        }
        28%,
        100% {
            opacity: 0;
            transform: scale(1.6);
        }
    }
    @keyframes hop {
        0%,
        60%,
        100% {
            transform: none;
        }
        30% {
            transform: translateY(-4px);
        }
    }
    @keyframes thread {
        to {
            stroke-dashoffset: 0;
        }
    }
    @keyframes appear {
        to {
            opacity: 1;
        }
    }
</style>
