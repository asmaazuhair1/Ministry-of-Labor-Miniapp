<script lang="ts">
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import LawsList from "@/components/cards/laws-list.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { appConfig } from "@/config/app.config";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { formatArabicNumber } from "@/utils/format.util";
    import { getLaws } from "./service";
    import type { LawDocument } from "@/types/content";

    /*
     * The full laws & instructions register, reached from Home's "الكل". It renders
     * every document with the same card Home's teaser uses, so one record always reads
     * as one card; this page only shows the complete list.
     */
    const lawsQuery = createQuery<LawDocument[]>({ key: "laws-list", fetcher: getLaws });
    const laws = $derived(lawsQuery.data ?? []);
    const badge = $derived(lawsQuery.data ? `${formatArabicNumber(laws.length)} مستند` : "");
</script>

<div class="px-gutter pt-5 pb-8">
    <PageBanner
        title="القوانين"
        accent="والتعليمات"
        description="قوانين وتعليمات {appConfig.metadata.ministryShortName}"
        {badge}
    />

    {#if lawsQuery.isLoading}
        <div class="mt-5 flex flex-col gap-4" aria-busy="true" aria-label="جارٍ التحميل">
            {#each Array(4) as _, i (i)}
                <!-- Mirrors the card's two zones so nothing jumps when the real cards land. -->
                <div class="overflow-hidden rounded-card border border-outline-variant/60 bg-surface-container">
                    <div class="flex items-center gap-3.5 p-4">
                        <Skeleton class="h-10 w-10 shrink-0 rounded-[10px]" />
                        <div class="flex flex-1 flex-col gap-2.5">
                            <Skeleton class="h-4 w-3/4" />
                            <Skeleton class="h-3 w-16" />
                        </div>
                    </div>
                    <div class="flex items-center gap-2.5 border-t border-outline-variant/40 px-4 py-3">
                        <Skeleton class="h-7 w-7 shrink-0 rounded-lg" />
                        <Skeleton class="h-3.5 w-24" />
                    </div>
                </div>
            {/each}
        </div>
    {:else if lawsQuery.error}
        <EmptyState
            icon="warning-circle"
            title="تعذّر تحميل القوانين"
            description="تحقّق من اتصالك بالإنترنت ثم حاول مرة أخرى."
            actionLabel="إعادة المحاولة"
            onAction={() => lawsQuery.refetch()}
        />
    {:else if !laws.length}
        <EmptyState
            icon="shield-check"
            title="لا توجد قوانين حالياً"
            description="سيتم نشر القوانين والتعليمات هنا عند توفرها."
        />
    {:else}
        <div class="mt-5">
            <LawsList {laws} />
        </div>
    {/if}
</div>
