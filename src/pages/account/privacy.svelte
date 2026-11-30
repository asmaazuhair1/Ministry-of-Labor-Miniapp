<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { PRIVACY_CHAPTERS } from "@/config/demo/legal.demo";
    import { rise, stagger } from "@/utils/motion";
    import DraftNote from "./components/draft-note.svelte";
    import ReadingPath from "./components/reading-path.svelte";

    const GLANCE = [
        { icon: "list-checks", label: "ما تحتاجه الخدمة فقط" },
        { icon: "eye", label: "تراجع ما قدّمته" },
        { icon: "pencil", label: "وتطلب تحديثه" },
    ];
</script>

<div class="px-gutter pt-5 pb-10">
    <PageBanner title="خصوصيتك" accent="أولاً" description="كيف نتعامل مع بياناتك، بكلمات بسيطة." />

    <ul class="mt-5 grid grid-cols-3" in:rise={{ delay: stagger(1) }}>
        {#each GLANCE as item, i (item.label)}
            <li class="flex flex-col items-center gap-2 px-2 text-center {i ? 'border-s border-outline-variant' : ''}">
                <AppIcon name={item.icon} size={26} weight="duotone" class="text-primary" />
                <span class="text-caption text-on-surface">{item.label}</span>
            </li>
        {/each}
    </ul>

    <div class="mt-6" in:rise={{ delay: stagger(2) }}><DraftNote /></div>
    <div class="mt-8"><ReadingPath chapters={PRIVACY_CHAPTERS} /></div>
</div>
