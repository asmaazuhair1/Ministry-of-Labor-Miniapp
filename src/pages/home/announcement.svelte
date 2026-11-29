<script lang="ts">
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import EditorialArticle from "@/components/editorial/editorial-article.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { getCategories } from "@/pages/services/service";
    import { formatArabicDate } from "@/utils/format.util";
    import { go, goReplace } from "@/utils/navigation";
    import { getAnnouncementById, getAnnouncements } from "./service";
    import type { Announcement } from "@/types/content";
    import type { ServiceCategory } from "@/types/services";

    interface Props {
        params?: { announcementId?: string };
    }
    const { params }: Props = $props();

    const query = createQuery<Announcement | null>({
        key: "announcement-details",
        fetcher: () => getAnnouncementById(params?.announcementId ?? ""),
    });
    const allQuery = createQuery<Announcement[]>({ key: "announcements-related", fetcher: getAnnouncements });
    const categoriesQuery = createQuery<ServiceCategory[]>({ key: "categories", fetcher: getCategories });

    const item = $derived(query.data ?? null);
    const others = $derived((allQuery.data ?? []).filter((a) => a.id !== item?.id).slice(0, 3));
    const kicker = $derived((categoriesQuery.data ?? []).find((c) => c.id === item?.category)?.title);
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
        {kicker}
    >
        {#if others.length}
            <section>
                <h2 class="mb-3 text-title-2 text-on-surface">إعلانات أخرى</h2>
                <div
                    class="-mx-gutter px-gutter flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-px-gutter pb-1"
                >
                    {#each others as other (other.id)}
                        <button
                            type="button"
                            onclick={() => go(`/announcements/${other.id}`)}
                            class="pressable snap-start shrink-0 w-[70%] overflow-hidden rounded-card bg-surface-container text-start shadow-e1"
                        >
                            {#if other.image}
                                <img src={other.image} alt="" loading="lazy" class="w-full h-24 object-cover" />
                            {/if}
                            <span class="block p-3">
                                <span class="block text-label text-on-surface line-clamp-2">{other.title}</span>
                                <span class="mt-1 block text-caption text-on-surface-muted"
                                    >{formatArabicDate(other.date)}</span
                                >
                            </span>
                        </button>
                    {/each}
                </div>
            </section>
        {/if}
    </EditorialArticle>
{/if}
