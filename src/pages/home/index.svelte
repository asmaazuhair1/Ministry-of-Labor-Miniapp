<script lang="ts">
    import { go } from "@/utils/navigation";
    import SectionHeader from "@/components/section-header.svelte";
    import CategoryCard from "@/components/cards/category-card.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import Greeting from "./components/greeting.svelte";
    import StorySlider from "./components/story-slider.svelte";
    import ServiceRow from "@/components/cards/service-row.svelte";
    import NewsCarousel from "./components/news-carousel.svelte";
    import ActiveRequests from "./components/active-requests.svelte";
    import LawsList from "@/components/cards/laws-list.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { getCategories, getServices } from "@/pages/services/service";
    import { getRequests } from "@/pages/requests/service";
    import { getAnnouncements, getLaws, getNews } from "./service";
    import { DEMO_USER } from "@/config/demo/user.demo";
    import { rise, stagger } from "@/utils/motion";
    import type { ServiceCategory, ServiceSummary } from "@/types/services";
    import type { Announcement, LawDocument, NewsItem } from "@/types/content";
    import type { RequestSummary } from "@/types/requests";

    const announcementsQuery = createQuery<Announcement[]>({ key: "announcements", fetcher: getAnnouncements });
    const categoriesQuery = createQuery<ServiceCategory[]>({ key: "home-categories", fetcher: getCategories });
    const servicesQuery = createQuery<ServiceSummary[]>({ key: "home-services", fetcher: getServices });
    const newsQuery = createQuery<NewsItem[]>({ key: "home-news", fetcher: getNews });
    const lawsQuery = createQuery<LawDocument[]>({ key: "home-laws", fetcher: getLaws });

    const services = $derived(servicesQuery.data ?? []);
    /** Closing card of the row: everything, on the services page. */
    const ALL: ServiceCategory = {
        id: "all",
        title: "كل الخدمات",
        description: "",
        icon: "squares-four",
        accent: "secondary",
    };
    const categoryCards = $derived([...(categoriesQuery.data ?? []), ALL]);

    const requestsQuery = createQuery<RequestSummary[]>({ key: "home-requests", fetcher: getRequests });
    /** Open requests (not completed or rejected), newest first. */
    const activeRequests = $derived(
        (requestsQuery.data ?? [])
            .filter((r) => r.status !== "completed" && r.status !== "rejected")
            .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    );

    const laws = $derived((lawsQuery.data ?? []).slice(0, 4));
</script>

<div class="px-gutter pt-5 pb-6 flex flex-col gap-section">
    <!-- Greeting + announcements slider -->
    <section class="flex flex-col gap-5" in:rise={{ delay: stagger(0) }}>
        <Greeting name={DEMO_USER.firstName} />
        {#if announcementsQuery.isLoading}
            <Skeleton class="h-[288px] rounded-hero" />
        {:else if announcementsQuery.data?.length}
            <StorySlider announcements={announcementsQuery.data} />
        {/if}
    </section>

    <!-- Active requests -->
    {#if requestsQuery.isLoading}
        <section>
            <SectionHeader title="طلباتي النشطة" />
            <Skeleton class="h-[176px] rounded-card" />
        </section>
    {:else if activeRequests.length}
        <section in:rise={{ delay: stagger(1) }}>
            <SectionHeader title="طلباتي النشطة" actionLabel="الكل" onAction={() => go("/requests")} />
            <ActiveRequests requests={activeRequests} />
        </section>
    {/if}

    <!-- Categories -->
    <section in:rise={{ delay: stagger(1) }}>
        <SectionHeader title="التصنيفات" />
        {#if categoriesQuery.isLoading}
            <div class="grid grid-cols-3 gap-2">
                {#each Array(3) as _, i (i)}
                    <Skeleton class="h-[194px] rounded-card" />
                {/each}
            </div>
        {:else}
            <div class="grid grid-cols-3 gap-2">
                {#each categoryCards as category, i (category.id)}
                    {@const inCard =
                        category.id === ALL.id ? services : services.filter((s) => s.categoryId === category.id)}
                    <CategoryCard
                        {category}
                        index={i}
                        total={inCard.length}
                        available={inCard.filter((s) => s.availability === "available").length}
                        onClick={(id) => go(id === ALL.id ? "/services" : `/services/category/${id}`)}
                    />
                {/each}
            </div>
        {/if}
    </section>

    <!-- Services (same card as the services page) -->
    <section in:rise={{ delay: stagger(2) }}>
        <SectionHeader title="الخدمات" actionLabel="الكل" onAction={() => go("/services")} />
        {#if servicesQuery.isLoading}
            <div class="flex flex-col gap-3">
                {#each Array(3) as _, i (i)}
                    <Skeleton class="h-[112px] rounded-card" />
                {/each}
            </div>
        {:else}
            <ul class="flex flex-col gap-3">
                {#each servicesQuery.data ?? [] as service, i (service.id)}
                    <li in:rise|global={{ delay: stagger(i) }}>
                        <ServiceRow {service} index={i} onClick={(id) => go(`/services/${id}`)} />
                    </li>
                {/each}
            </ul>
        {/if}
    </section>

    <!-- News -->
    <section in:rise={{ delay: stagger(3) }}>
        <SectionHeader title="الاخبار" actionLabel="الكل" onAction={() => go("/news")} />
        {#if newsQuery.isLoading}
            <div class="flex gap-3 overflow-hidden">
                <Skeleton class="shrink-0 w-[85%] h-[188px] rounded-card" />
                <Skeleton class="shrink-0 w-[85%] h-[188px] rounded-card" />
            </div>
        {:else}
            <NewsCarousel news={newsQuery.data ?? []} />
        {/if}
    </section>

    <!-- Laws -->
    <section in:rise={{ delay: stagger(4) }}>
        <SectionHeader title="القوانين والتعليمات" actionLabel="الكل" onAction={() => go("/laws")} />
        {#if lawsQuery.isLoading}
            <div class="flex flex-col gap-3">
                {#each Array(4) as _, i (i)}
                    <Skeleton class="h-[108px] rounded-card" />
                {/each}
            </div>
        {:else}
            <LawsList {laws} />
        {/if}
    </section>
</div>
