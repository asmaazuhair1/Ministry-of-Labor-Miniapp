<script lang="ts">
    import { rise, stagger } from "@/utils/motion";

    /*
     * Receipt card. A small receipt page stands in a soft pocket whose edge is a gold
     * thread; it rises as the card scrolls into view and slides back down while the
     * card is pressed, as if being saved. The arrow lands in a tray of the same curve.
     */
    interface Props {
        onOpen: () => void;
    }
    const { onOpen }: Props = $props();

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
            { threshold: 0.5 },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<button
    type="button"
    use:watch
    onclick={onOpen}
    class="receipt pressable relative flex h-[92px] w-full items-center gap-2 overflow-hidden rounded-card ps-[116px] pe-4 max-[340px]:ps-[108px] text-start {seen
        ? 'is-seen'
        : ''}"
    in:rise={{ delay: stagger(2) }}
>
    <!-- Page in its pocket -->
    <span class="scene" aria-hidden="true">
        <span class="glow"></span>
        <svg class="page" width="52" height="68" viewBox="0 0 52 68" fill="none">
            <path
                d="M7 1 H38 L51 14 V61 a6 6 0 0 1 -6 6 H7 a6 6 0 0 1 -6 -6 V7 a6 6 0 0 1 6 -6 Z"
                fill="var(--color-surface-container)"
                stroke="color-mix(in srgb, var(--color-secondary) 40%, white)"
            />
            <path
                d="M38 1 V9 a5 5 0 0 0 5 5 H51 Z"
                fill="var(--color-secondary-container)"
                stroke="color-mix(in srgb, var(--color-secondary) 40%, white)"
                stroke-linejoin="round"
            />
            <path
                d="M28 24 H42 M28 31 H42 M14 38 H42"
                stroke="color-mix(in srgb, var(--color-secondary) 45%, white)"
                stroke-width="2"
                stroke-linecap="round"
            />
            <circle cx="16" cy="25" r="7.5" fill="var(--color-primary)" />
            <path
                class="tick"
                pathLength="1"
                d="M12.6 25.2 L15 27.6 L19.4 22.8"
                stroke="white"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
        <svg class="pocket" width="124" height="40" viewBox="0 0 124 40" fill="none">
            <path d="M0 22 C26 22 34 4 62 4 S98 22 124 22 V40 H0 Z" fill="var(--color-surface-container)" />
            <path
                class="thread"
                pathLength="1"
                d="M124 22 C98 22 90 4 62 4 S26 22 0 22"
                stroke="var(--color-secondary)"
                stroke-width="1.5"
                stroke-linecap="round"
            />
        </svg>
    </span>

    <span class="relative min-w-0 flex-1">
        <span class="block text-headline text-on-surface">تحميل الوصل</span>
        <span class="mt-0.5 block text-caption text-on-surface-variant">وصل الدفع بصيغة PDF</span>
    </span>

    <svg
        class="relative shrink-0 text-secondary"
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <path d="M7 25 C10 34 30 34 33 25" />
        <path class="arrow" d="M20 7 V24 M14 18.5 L20 24.5 L26 18.5" />
    </svg>
</button>

<style>
    .receipt {
        background: linear-gradient(
            to left,
            color-mix(in srgb, var(--color-secondary-container) 75%, var(--color-surface-container)),
            var(--color-surface-container) 62%
        );
        box-shadow: var(--shadow-e1);
    }
    .scene {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 124px;
        height: 100%;
    }
    .glow {
        position: absolute;
        left: 50%;
        bottom: -14px;
        width: 120px;
        height: 110px;
        transform: translateX(-50%);
        background: radial-gradient(
            closest-side,
            color-mix(in srgb, var(--color-secondary) 24%, transparent),
            transparent
        );
    }
    .page {
        position: absolute;
        left: 36px;
        bottom: 4px;
        transform: translateY(58px) rotate(0deg);
        transition: transform 1100ms var(--ease-decelerate) 150ms;
        filter: drop-shadow(0 4px 8px rgb(17 27 25 / 0.08));
    }
    .is-seen .page {
        transform: translateY(-4px) rotate(-4deg);
    }
    .receipt:active .page {
        transform: translateY(26px) rotate(0deg);
        transition: transform 320ms var(--ease-standard);
    }
    /* The pocket dissolves into the card toward the words. */
    .pocket {
        position: absolute;
        left: 0;
        bottom: 0;
        mask-image: linear-gradient(to left, black 72%, transparent);
    }
    .thread,
    .tick {
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 1.01;
    }
    .thread {
        transition: stroke-dashoffset 1200ms var(--ease-standard) 100ms;
    }
    .tick {
        transition: stroke-dashoffset 420ms var(--ease-decelerate) 950ms;
    }
    .is-seen .thread,
    .is-seen .tick {
        stroke-dashoffset: 0;
    }
    .arrow {
        animation: land 4.5s var(--ease-standard) 1.6s infinite;
        transition: transform var(--duration-base) var(--ease-standard);
    }
    .receipt:active .arrow {
        animation: none;
        transform: translateY(4px);
    }
    @keyframes land {
        0%,
        70%,
        100% {
            transform: none;
        }
        80% {
            transform: translateY(-3px);
        }
        90% {
            transform: translateY(2px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .page,
        .receipt:active .page,
        .thread,
        .tick {
            transition: none;
        }
        .arrow {
            animation: none;
        }
    }
</style>
