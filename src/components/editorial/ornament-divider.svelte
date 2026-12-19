<script lang="ts">
    /* Simple divider: a small diamond at the start, and a fine gold line running from it. It draws itself once. */
    let { delay = 0, class: className = "" }: { delay?: number; class?: string } = $props();
</script>

<div class="ornament {className}" style="--delay:{delay}ms" aria-hidden="true">
    <span class="diamond"></span>
    <span class="rule"></span>
</div>

<style>
    .ornament {
        --ink: color-mix(in srgb, var(--color-secondary) 65%, transparent);
        display: flex;
        align-items: center;
        gap: 10px;
        height: 12px;
    }

    /* solid beside the diamond (right), fading towards the left edge */
    .rule {
        flex: 1;
        height: 1px;
        background: linear-gradient(to left, var(--ink), transparent);
        transform-origin: right;
        animation: extend 900ms var(--ease-decelerate) calc(var(--delay) + 250ms) both;
    }

    .diamond {
        width: 7px;
        height: 7px;
        margin-inline-start: 2px; /* its turned corner lines up with the text edge */
        border: 1.5px solid var(--color-secondary);
        rotate: 45deg;
        animation: appear 600ms var(--ease-decelerate) var(--delay) both;
    }

    @keyframes extend {
        from {
            transform: scaleX(0);
        }
    }
    @keyframes appear {
        from {
            opacity: 0;
            scale: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .rule,
        .diamond {
            animation: none;
        }
    }
</style>
