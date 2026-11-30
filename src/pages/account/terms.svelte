<script lang="ts">
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { TERMS_CHAPTERS } from "@/config/demo/legal.demo";
    import { rise, stagger } from "@/utils/motion";
    import DraftNote from "./components/draft-note.svelte";
    import ReadingPath from "./components/reading-path.svelte";
</script>

<div class="px-gutter pt-5 pb-10">
    <PageBanner title="شروط" accent="واضحة" description="ما نتفق عليه عند استخدام التطبيق وتقديم الطلبات." />
    <div class="mt-5" in:rise={{ delay: stagger(1) }}><DraftNote /></div>
    <div class="mt-8"><ReadingPath chapters={TERMS_CHAPTERS} /></div>
</div>
