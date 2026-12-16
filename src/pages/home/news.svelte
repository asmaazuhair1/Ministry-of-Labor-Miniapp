<script lang="ts">
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import EditorialArticle from "@/components/editorial/editorial-article.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { goReplace } from "@/utils/navigation";
    import { getNewsById } from "./service";
    import type { NewsItem } from "@/types/content";

    interface Props {
        params?: { newsId?: string };
    }
    const { params }: Props = $props();

    const query = createQuery<NewsItem | null>({
        key: "news-details",
        fetcher: () => getNewsById(params?.newsId ?? ""),
    });
    const news = $derived(query.data ?? null);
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
{:else if !news}
    <EmptyState
        icon="newspaper"
        title="الخبر غير موجود"
        description="ربما حُذف هذا الخبر أو تغيّر رابطه."
        actionLabel="كل الأخبار"
        onAction={() => goReplace("/news")}
    />
{:else}
    <EditorialArticle
        id={news.id}
        kind="news"
        title={news.title}
        date={news.date}
        lead={news.excerpt}
        body={news.body}
        image={news.image}
        icon={news.icon}
    />
{/if}
