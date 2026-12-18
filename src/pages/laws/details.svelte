<script lang="ts">
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { goReplace } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import { downloadLaw } from "./download";
    import { getLawById } from "./service";
    import LawDocumentHeader from "./components/law-document-header.svelte";
    import LawFacts from "./components/law-facts.svelte";
    import LawDownloadPanel from "./components/law-download-panel.svelte";
    import type { LawDocument } from "@/types/content";

    /*
     * One filed document from القوانين والتعليمات: the document drawn as a folio beside
     * its title, its facts as a 2×2 grid of tiles, then the download card. Each part
     * carries its own staged entrance (folio → tiles → download).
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

    function download() {
        if (!law) return;
        haptic("light");
        downloadLaw(law);
    }
</script>

<div class="flex min-h-full flex-col pb-8">
    {#if query.isLoading}
        <div class="flex flex-col gap-4 px-gutter pt-5" aria-busy="true" aria-label="جارٍ التحميل">
            <Skeleton class="h-28 w-full rounded-card" />
            <Skeleton class="h-52 w-full rounded-card" />
            <Skeleton class="h-24 w-full rounded-card" />
        </div>
    {:else if query.error}
        <EmptyState
            icon="warning-circle"
            title="تعذّر تحميل الوثيقة"
            description="تحقّق من اتصالك بالإنترنت ثم حاول مرة أخرى."
            actionLabel="إعادة المحاولة"
            onAction={() => query.refetch()}
        />
    {:else if !law}
        <EmptyState
            icon="scales"
            title="الوثيقة غير موجودة"
            description="تعذّر العثور على هذه الوثيقة."
            actionLabel="العودة إلى القوانين"
            onAction={() => goReplace("/laws")}
        />
    {:else}
        <div class="px-gutter pt-5">
            <LawDocumentHeader {law} />
        </div>
        <div class="mt-7 px-gutter">
            <LawFacts {law} />
        </div>
        <div class="mt-4 px-gutter">
            <LawDownloadPanel
                fileName={law.title}
                fileSize={law.fileSize}
                hasFile={!!law.fileUrl}
                onDownload={download}
            />
        </div>
    {/if}
</div>
