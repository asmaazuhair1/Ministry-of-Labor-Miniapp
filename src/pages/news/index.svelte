<script lang="ts">
    import NewsCard from "@/components/cards/news-card.svelte";
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { reducedMotion, rise, stagger } from "@/utils/motion";
    import { go } from "@/utils/navigation";
    import { getNews } from "./service";
    import type { NewsItem } from "@/types/content";

    /* Every story has equal weight; photo, date and title morph into the article on open. */
    const newsQuery = createQuery<NewsItem[]>({ key: "news-list", fetcher: getNews });

    const news = $derived(
        (newsQuery.data ?? []).slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    );
</script>

<div class="px-gutter pt-5 pb-8">
    {#if newsQuery.isLoading}
        <Skeleton class="-mx-gutter -mt-5 h-[88px] rounded-none rounded-b-card" />
        <div class="mt-5 flex flex-col gap-5">
            {#each Array(3) as _, i (i)}
                <Skeleton class="h-[300px] rounded-card" />
            {/each}
        </div>
    {:else if !news.length}
        <EmptyState
            icon="newspaper"
            title="لا توجد أخبار حالياً"
            description="تابعنا للاطّلاع على آخر أخبار الوزارة وفعالياتها."
        />
    {:else}
        <PageBanner
            title="أخبار"
            accent="الوزارة"
            description="آخر أخبار وزارة العمل والشؤون الاجتماعية ومبادراتها وفعالياتها."
        />

        <ul class="mt-5 flex flex-col gap-5">
            {#each news as item, i (item.id)}
                <li in:rise|global={{ delay: reducedMotion() ? 0 : stagger(i + 1) }}>
                    <NewsCard {item} index={i} onClick={(id) => go(`/news/${id}`)} />
                </li>
            {/each}
        </ul>
    {/if}
</div>
