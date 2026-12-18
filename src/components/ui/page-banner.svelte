<script lang="ts">
    import { rise, stagger } from "@/utils/motion";

    /*
     * Page opening. A light sky that ends in a soft horizon, with a gold thread drawn
     * along its crest. Words only — calm, no ornament.
     */
    interface Props {
        title: string;
        /** Second part of the title, in gold. */
        accent?: string;
        description?: string;
        /** Optional count pill opposite the title, e.g. "٦ مستند". */
        badge?: string;
    }
    const { title, accent = "", description = "", badge = "" }: Props = $props();

    const uid = $props.id();

    const HORIZON = "M0 30 Q50 -10 100 30";
</script>

<section class="sky relative -mx-gutter -mt-5 overflow-hidden px-gutter pt-6 pb-12" in:rise>
    <!-- Words -->
    <div class="relative z-10">
        <div class="flex items-start justify-between gap-3">
            <h2 class="text-title-1 text-on-surface" in:rise|global={{ delay: stagger(1) }}>
                {title}
                {#if accent}<span class="text-secondary">{accent}</span>{/if}
            </h2>
            {#if badge}
                <span
                    class="mt-1 shrink-0 rounded-[8px] border border-secondary/30 bg-secondary-container/60 px-2.5 py-1 text-[11px] leading-4 font-bold text-secondary"
                    in:rise|global={{ delay: stagger(2) }}>{badge}</span
                >
            {/if}
        </div>
        {#if description}
            <p class="mt-1.5 text-body text-on-surface-variant" in:rise|global={{ delay: stagger(3) }}>{description}</p>
        {/if}
    </div>

    <!-- Horizon -->
    <svg
        class="pointer-events-none absolute inset-x-0 -bottom-px h-[30px] w-full"
        viewBox="0 0 100 30"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
    >
        <defs>
            <linearGradient id="{uid}-g" x1="0" x2="100" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="var(--color-secondary)" stop-opacity="0.1" />
                <stop offset="0.55" stop-color="var(--color-secondary)" />
                <stop offset="1" stop-color="var(--color-secondary)" stop-opacity="0.1" />
            </linearGradient>
        </defs>
        <path d="{HORIZON} Z" fill="var(--color-surface)" />
        <g class="crest">
            <path d={HORIZON} stroke="url(#{uid}-g)" stroke-width="1.75" vector-effect="non-scaling-stroke" />
        </g>
    </svg>
</section>

<style>
    .sky {
        background:
            radial-gradient(
                80% 110% at 0% 100%,
                color-mix(in srgb, var(--color-primary-container) 95%, transparent),
                transparent 75%
            ),
            linear-gradient(
                to bottom,
                var(--color-surface),
                color-mix(in srgb, var(--color-primary-container) 55%, var(--color-surface))
            );
    }
    .crest {
        animation: wipe 1300ms var(--ease-standard) 250ms both;
    }
    @keyframes wipe {
        from {
            clip-path: inset(-6px 0 -6px 100%);
        }
        to {
            clip-path: inset(-6px 0 -6px 0);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .crest {
            animation: none;
        }
    }
</style>
