<script lang="ts">
    import { flip } from "svelte/animate";
    import EmptyState from "@/components/empty-state.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import NotificationRow from "./components/notification-row.svelte";
    import { notifications, unreadCount, markAsRead } from "@/store/notifications-state";
    import { formatArabicNumber } from "@/utils/format.util";
    import { duration, easing, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import type { AppNotification } from "@/types/notifications";

    /*
     * One calm list, newest first, under the same banner as the services page.
     * Unread cards carry a gold edge and a filled seal.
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
        <PageBanner
            title="مركز"
            accent="الإشعارات"
            description="{unreadLabel($unreadCount)}. تابع هنا تحديثات معاملاتك وإعلانات الوزارة أولاً بأول."
        />

        <ul class="mt-4 flex flex-col gap-3.5">
            {#each sorted as item, i (item.id)}
                <li animate:flip={flipOptions()} in:rise={{ delay: stagger(i + 1) }}>
                    <NotificationRow {item} onOpen={open} onRead={markAsRead} />
                </li>
            {/each}
        </ul>
    {/if}
</div>
