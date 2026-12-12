<script lang="ts">
    import { flip } from "svelte/animate";
    import AppIcon from "@/components/app-icon.svelte";
    import EmptyState from "@/components/empty-state.svelte";
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import NotificationRow from "./components/notification-row.svelte";
    import { notifications, unreadCount, markAsRead, markAllAsRead } from "@/store/notifications-state";
    import { formatArabicNumber } from "@/utils/format.util";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import type { AppNotification } from "@/types/notifications";

    /*
     * One calm list, newest first. Unread cards carry a gold edge and a filled seal;
     * "mark all as read" sits in a gold pill beside the title with the live count.
     */
    const sorted = $derived(
        $notifications.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    );
    const flipOptions = () => ({ duration: reducedMotion() ? 0 : duration("slow"), easing: easing("standard") });

    function unreadLabel(n: number) {
        if (n === 0) return "لا توجد إشعارات جديدة";
        if (n === 1) return "إشعار واحد غير مقروء";
        if (n === 2) return "إشعاران غير مقروءين";
        return `${formatArabicNumber(n)} ${n <= 10 ? "إشعارات غير مقروءة" : "إشعاراً غير مقروء"}`;
    }

    function open(item: AppNotification) {
        markAsRead(item.id);
        if (item.requestId) go(`/requests/${item.requestId}`);
    }
</script>

<div class="px-gutter pt-5 pb-8">
    {#if sorted.length === 0}
        <EmptyState icon="bell" title="كل شيء هادئ" description="ستظهر هنا تحديثات معاملاتك وإعلانات الوزارة." />
    {:else}
        <header class="head relative -mx-gutter -mt-5 overflow-hidden px-gutter pt-6 pb-7" in:rise>
            <LatticePattern
                tile={26}
                class="notif-lattice pointer-events-none absolute inset-y-0 end-0 h-full w-3/5 text-secondary opacity-[0.12]"
            />
            <div class="relative flex items-start justify-between gap-3">
                <div class="min-w-0">
                    <h1 class="text-[26px] leading-[36px] font-bold text-on-surface">الإشعارات</h1>
                    <p class="mt-1 text-label text-on-surface-variant">{unreadLabel($unreadCount)}</p>
                </div>
                {#if $unreadCount > 0}
                    <button
                        type="button"
                        onclick={markAllAsRead}
                        class="pill pressable mt-1 flex h-11 shrink-0 items-center gap-2.5 rounded-full ps-3.5 pe-4 text-label"
                    >
                        <span class="tabular-nums">{formatArabicNumber($unreadCount)}</span>
                        <span class="h-4 w-px bg-secondary/40" aria-hidden="true"></span>
                        <AppIcon name="check-circle" size={18} />
                        <span>تحديد الكل كمقروء</span>
                    </button>
                {/if}
            </div>
        </header>

        <ul class="mt-4 flex flex-col gap-3.5">
            {#each sorted as item, i (item.id)}
                <li animate:flip={flipOptions()} in:rise={{ delay: stagger(i + 1) }}>
                    <NotificationRow {item} onOpen={open} onRead={markAsRead} />
                </li>
            {/each}
        </ul>
    {/if}
</div>

<style>
    .head {
        border-end-start-radius: 40px;
        background: linear-gradient(
            to bottom,
            color-mix(in srgb, var(--color-secondary-container) 45%, var(--color-surface)),
            var(--color-surface)
        );
    }
    :global(.notif-lattice) {
        mask-image: linear-gradient(to right, black, transparent);
    }
    .pill {
        border: 1.5px solid color-mix(in srgb, var(--color-secondary) 45%, transparent);
        background: color-mix(in srgb, var(--color-secondary-container) 55%, var(--color-surface-container));
        color: color-mix(in srgb, var(--color-secondary) 70%, black);
    }
</style>
