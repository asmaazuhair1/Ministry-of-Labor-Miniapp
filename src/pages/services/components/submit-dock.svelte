<script lang="ts">
    import { fly } from "svelte/transition";
    import AppIcon from "@/components/app-icon.svelte";
    import SafeArea from "@/components/safe-area.svelte";
    import Button from "@/components/ui/button.svelte";
    import CountUp from "@/components/ui/count-up.svelte";
    import { duration, easing, pop, reducedMotion } from "@/utils/motion";

    /*
     * Floating submit dock. The button carries the form's progress: a gold ring
     * around its arrow closes as required fields are filled, with a quiet "x of y".
     * Complete, the count gives way to "ready" and the ring's arrow comes alive.
     * The button always works — an early tap shows what is missing.
     */
    interface Props {
        total: number;
        done: number;
        required: number;
        shake?: boolean;
    }
    const { total, done, required, shake = false }: Props = $props();

    const complete = $derived(done >= required);
    const ratio = $derived(required ? Math.min(done / required, 1) : 0);
    const R = 17;
    const C = 2 * Math.PI * R;
    const swap = () => ({
        y: 8,
        duration: reducedMotion() ? 0 : duration("base"),
        easing: easing("decelerate"),
    });
</script>

<div class="veil pointer-events-none fixed inset-x-0 bottom-0 z-20 h-32" aria-hidden="true"></div>

<SafeArea bottom class="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center">
    <div class="w-full max-w-[480px] px-3 pb-3">
        <div
            class="pointer-events-auto flex items-center gap-3 rounded-frame border border-outline-variant bg-surface-container p-2 ps-4 shadow-e3"
        >
            <div class="min-w-0 shrink-0">
                <p class="text-caption text-on-surface-variant">المبلغ</p>
                <p class="text-title-2 whitespace-nowrap text-on-surface">
                    <CountUp value={total} /> <span class="text-caption font-bold">د.ع</span>
                </p>
            </div>

            <Button type="submit" size="lg" class="h-16 min-w-0 flex-1 justify-between rounded-frame ps-4 pe-3" {shake}>
                <span class="min-w-0 text-start">
                    <span class="block truncate text-headline">إرسال الطلب</span>
                    <span class="mt-0.5 grid text-caption font-normal text-on-primary/85">
                        {#key complete}
                            <span class="col-start-1 row-start-1 truncate tabular-nums" in:fly={swap()}>
                                {complete ? "جاهز للإرسال" : `اكتمل ${done} من ${required}`}
                            </span>
                        {/key}
                    </span>
                </span>

                <span class="relative grid h-10 w-10 shrink-0 place-items-center" aria-hidden="true">
                    <svg class="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 40 40" fill="none">
                        <circle cx="20" cy="20" r={R} stroke="currentColor" stroke-width="2.5" opacity="0.22" />
                        <circle
                            class="arc"
                            cx="20"
                            cy="20"
                            r={R}
                            stroke="var(--color-secondary-container)"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-dasharray={C}
                            stroke-dashoffset={C * (1 - ratio)}
                            opacity={ratio > 0 ? 1 : 0}
                        />
                    </svg>
                    {#if complete}
                        <span
                            class="absolute inset-[6px] grid place-items-center rounded-full bg-secondary-container text-primary"
                            in:pop
                        >
                            <span class="nudge"><AppIcon name="arrow-left" size={16} weight="bold" /></span>
                        </span>
                    {:else}
                        <AppIcon name="arrow-left" size={16} weight="bold" />
                    {/if}
                </span>
            </Button>
        </div>
    </div>
</SafeArea>

<style>
    /* Content dissolves beneath the dock instead of being cut by a slab. */
    .veil {
        background: linear-gradient(to top, var(--color-surface) 35%, transparent);
    }
    .arc {
        transition: stroke-dashoffset var(--duration-hero) var(--ease-decelerate);
    }
    .nudge {
        animation: nudge 2.6s var(--ease-standard) infinite;
    }
    @keyframes nudge {
        0%,
        60%,
        100% {
            transform: none;
        }
        78% {
            transform: translateX(-3px);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .arc {
            transition: none;
        }
        .nudge {
            animation: none;
        }
    }
</style>
