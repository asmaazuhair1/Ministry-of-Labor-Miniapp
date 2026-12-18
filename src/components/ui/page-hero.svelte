<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";

    /*
     * Page hero for reading pages: a small eyebrow with a growing gold bar, the
     * title, a large faint icon swaying off the edge and a patch of dots. It sits
     * under the app header (which keeps the page title and back arrow).
     */
    interface Props {
        /** Small label above the title, e.g. "حماية بياناتك". */
        overline: string;
        title: string;
        /** AppIcon name for the faint watermark. */
        icon: string;
    }

    let { overline, title, icon }: Props = $props();
</script>

<header class="hero">
    <span class="dots" aria-hidden="true"></span>
    <span class="watermark" aria-hidden="true"><AppIcon name={icon} size={120} weight="fill" /></span>

    <div class="relative flex flex-col gap-2">
        <span class="eyebrow">
            <span class="bar" aria-hidden="true"></span>
            {overline}
        </span>
        <h1 class="title">{title}</h1>
    </div>
</header>

<style>
    .hero {
        position: relative;
        overflow: hidden;
        isolation: isolate;
        padding: 22px 20px 24px;
        border-end-start-radius: var(--radius-card);
        border-end-end-radius: var(--radius-card);
        background: var(--color-surface-container);
        border-bottom: 1px solid color-mix(in srgb, var(--color-primary) 12%, transparent);
        box-shadow: 0 12px 28px -22px color-mix(in srgb, var(--color-primary) 55%, black);
    }

    .dots {
        position: absolute;
        z-index: -1;
        bottom: 10px;
        left: 84px;
        width: 90px;
        height: 44px;
        background-image: radial-gradient(
            color-mix(in srgb, var(--color-primary) 22%, transparent) 1.2px,
            transparent 1.2px
        );
        background-size: 9px 9px;
        -webkit-mask-image: linear-gradient(to right, transparent, #000);
        mask-image: linear-gradient(to right, transparent, #000);
    }

    /* large faint icon bleeding off the edge */
    .watermark {
        position: absolute;
        z-index: -1;
        bottom: -38px;
        left: -26px;
        display: flex;
        color: var(--color-primary);
        opacity: 0.06;
        transform: rotate(-14deg);
        animation: sway 10s ease-in-out infinite alternate;
    }

    .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.02em;
        color: var(--color-primary);
        animation: rise 0.55s var(--ease-decelerate) both;
    }

    .bar {
        width: 18px;
        height: 3px;
        border-radius: 9999px;
        background: linear-gradient(
            90deg,
            var(--color-secondary),
            color-mix(in srgb, var(--color-secondary) 55%, white)
        );
        transform-origin: right;
        animation: grow 0.6s var(--ease-decelerate) 0.15s both;
    }

    .title {
        font-size: 1.25rem;
        font-weight: 900;
        line-height: 1.1;
        color: var(--color-on-surface);
        animation: rise 0.6s var(--ease-decelerate) 0.08s both;
    }

    @keyframes sway {
        to {
            transform: rotate(-4deg) translateY(-4px);
        }
    }

    @keyframes grow {
        from {
            transform: scaleX(0);
        }
    }

    @keyframes rise {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .watermark,
        .eyebrow,
        .bar,
        .title {
            animation: none;
        }
    }
</style>
