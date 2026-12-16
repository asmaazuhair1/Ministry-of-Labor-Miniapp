<script lang="ts">
    import { go } from "@/utils/navigation";
    import NewsSlide from "./news-slide.svelte";
    import type { NewsItem } from "@/types/content";

    /** Editorial snap carousel: one slide at 78% width, the next one peeks in. */
    interface Props {
        news: NewsItem[];
    }
    const { news }: Props = $props();
</script>

<div class="-mx-gutter px-gutter flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-px-gutter pb-1">
    {#each news as item (item.id)}
        <div class="snap-start shrink-0 w-[78%]">
            <NewsSlide {item} onClick={(id) => go(`/news/${id}`)} />
        </div>
    {/each}
</div>
