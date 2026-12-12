<script lang="ts">
    import { Spring } from "svelte/motion";
    import AppIcon from "@/components/app-icon.svelte";
    import { formatRelativeArabic } from "@/utils/format.util";
    import { reducedMotion } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";
    import type { AppNotification, NotificationKind } from "@/types/notifications";

    /*
     * Notification row. Tap opens it; swipe sideways past the threshold to mark
     * it read (the row springs back and the list re-flows it into "earlier").
     */
    interface Props {
        item: AppNotification;
        onOpen: (item: AppNotification) => void;
        onRead: (id: string) => void;
    }
    const { item, onOpen, onRead }: Props = $props();

    const KIND_ICON: Record<NotificationKind, string> = {
        submission: "file-text",
        "status-change": "arrow-left",
        "payment-request": "wallet",
        "payment-confirmed": "check-circle",
        "missing-documents": "warning-circle",
        approved: "check-circle",
        rejected: "x-circle",
        announcement: "megaphone",
    };
    const THRESHOLD = 72;
    const x = new Spring(0, { stiffness: 0.15, damping: 0.8 });
    let start: { x: number; y: number } | null = null;
    let horizontal = false;
    let moved = false;

    const armed = $derived(Math.abs(x.current) > THRESHOLD);

    function down(e: PointerEvent) {
        start = { x: e.clientX, y: e.clientY };
        horizontal = false;
        moved = false;
    }
    function move(e: PointerEvent) {
        if (!start || item.read) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!horizontal) {
            if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
            horizontal = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }
        moved = true;
        x.set(Math.max(-120, Math.min(120, dx)), { instant: true });
    }
    function up() {
        if (!start) return;
        start = null;
        if (moved && armed && !item.read) {
            haptic("light");
            onRead(item.id);
        }
        x.set(0, { instant: reducedMotion() });
    }
    function click() {
        if (moved) return;
        onOpen(item);
    }
</script>

<div class="relative overflow-hidden rounded-[18px]">
    <!-- Revealed behind the card while swiping -->
    {#if !item.read}
        <div
            class="absolute inset-0 flex items-center px-6 bg-secondary-container text-secondary {x.current > 0
                ? 'justify-start'
                : 'justify-end'}"
            aria-hidden="true"
        >
            <span
                class="inline-flex items-center gap-1.5 text-label transition-transform duration-[var(--duration-fast)] {armed
                    ? 'scale-110'
                    : 'scale-100'}"
            >
                <AppIcon name="check" size={18} weight="bold" /> تم القراءة
            </span>
        </div>
    {/if}

    <button
        type="button"
        onclick={click}
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
        class="card relative flex w-full items-start gap-4 p-5 text-start touch-pan-y select-none {item.read
            ? ''
            : 'is-unread'}"
        style="transform: translateX({x.current}px)"
        aria-label="{item.title}{item.read ? '' : '، غير مقروء'}"
    >
        <span class="mark grid h-12 w-12 shrink-0 place-items-center rounded-full" aria-hidden="true">
            <AppIcon name={KIND_ICON[item.kind]} size={20} weight={item.read ? "regular" : "fill"} />
        </span>
        <span class="min-w-0 flex-1">
            <span class="flex items-center gap-2 text-caption text-on-surface-muted">
                {#if !item.read}<span class="h-2 w-2 shrink-0 rounded-full bg-secondary/70"></span>{/if}
                {formatRelativeArabic(item.date)}
            </span>
            <span class="mt-1.5 block text-[16px] leading-[26px] font-bold text-on-surface">{item.title}</span>
            <span class="mt-1.5 block text-[14px] leading-[26px] text-on-surface-variant line-clamp-2">{item.body}</span
            >
        </span>
    </button>
</div>

<style>
    .card {
        border-radius: 18px;
        border: 1px solid var(--color-outline-variant);
        background: var(--color-surface-container);
        transition: border-color var(--duration-base) var(--ease-standard);
    }
    .card.is-unread {
        border-color: color-mix(in srgb, var(--color-secondary) 38%, var(--color-outline-variant));
    }
    .mark {
        border: 1px solid var(--color-outline-variant);
        color: var(--color-on-surface-variant);
        transition:
            background-color var(--duration-base) var(--ease-standard),
            box-shadow var(--duration-base) var(--ease-standard);
    }
    /* Unread: a filled gold seal inside a soft halo. */
    .is-unread .mark {
        border: 2px solid color-mix(in srgb, var(--color-secondary) 70%, transparent);
        background: var(--color-surface-container);
        color: color-mix(in srgb, var(--color-secondary) 70%, black);
        box-shadow: 0 0 0 5px var(--color-secondary-container);
    }
</style>
