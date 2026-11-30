<script lang="ts">
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import EditorialArticle from "@/components/editorial/editorial-article.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { goReplace } from "@/utils/navigation";
    import { getAnnouncementById } from "./service";
    import type { Announcement } from "@/types/content";

    interface Props {
        params?: { announcementId?: string };
    }
    const { params }: Props = $props();

    const query = createQuery<Announcement | null>({
        key: "announcement-details",
        fetcher: () => getAnnouncementById(params?.announcementId ?? ""),
    });

    const item = $derived(query.data ?? null);
</script>

{#if query.isLoading}
    <Skeleton class="h-72 rounded-none" />
    <div class="px-gutter pt-6 flex flex-col gap-3">
        <Skeleton class="h-7 w-11/12" />
        <Skeleton class="h-7 w-2/3" />
        <Skeleton class="h-4 w-1/2" />
        <Skeleton class="mt-4 h-4 w-full" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-4/5" />
    </div>
{:else if !item}
    <EmptyState
        icon="megaphone"
        title="الإعلان غير موجود"
        description="ربما انتهى هذا الإعلان أو تغيّر رابطه."
        actionLabel="العودة للرئيسية"
        onAction={() => goReplace("/")}
    />
{:else}
    <EditorialArticle
        id={item.id}
        kind="announcement"
        title={item.title}
        date={item.date}
        lead={item.description}
        body={item.body}
        image={item.image}
        icon="megaphone"
    />
{/if}
