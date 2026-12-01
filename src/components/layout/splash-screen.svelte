<script lang="ts">
    import { onMount } from "svelte";
    import { appConfig } from "@/config/app.config";
    import { reducedMotion } from "@/utils/motion";

    /*
     * "Gathering" splash. On plain white, many small dots — people — turn slowly into
     * place around the ministry's emblem in the spiral a sunflower grows by; gold arms
     * run through the teal. One soft ripple passes outward, the name opens from a thin
     * gold line, and on exit the circle opens wide and lets the app through.
     * Tap to skip. Reduced motion: the finished scene, a short hold, a fade.
     */
    interface Props {
        onDone: () => void;
    }
    const { onDone }: Props = $props();

    const HOLD_MS = 2500; // when the exit starts
    const EXIT_MS = 560;
    const REDUCED_HOLD_MS = 900;

    let leaving = $state(false);
    let done = false;

    function finish() {
        if (done) return;
        done = true;
        leaving = true;
        setTimeout(onDone, reducedMotion() ? 140 : EXIT_MS);
    }

    onMount(() => {
        const timer = setTimeout(finish, reducedMotion() ? REDUCED_HOLD_MS : HOLD_MS);
        return () => clearTimeout(timer);
    });

    /* Sunflower spiral in a 360×360 box; the first seeds are left out for the emblem. */
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));
    const STEP = 10.2;
    const FIRST = 66;
    const COUNT = 210;
    const DOTS = Array.from({ length: COUNT }, (_, k) => {
        const n = FIRST + k;
        const r = STEP * Math.sqrt(n);
        const a = n * GOLDEN;
        const far = k / (COUNT - 1); // 0 beside the emblem → 1 at the rim
        return {
            x: +(180 + r * Math.cos(a)).toFixed(2),
            y: +(180 + r * Math.sin(a)).toFixed(2),
            size: +(3.3 - far * 2.1).toFixed(2),
            opacity: +(1 - far * 0.82).toFixed(2),
            gold: n % 7 === 0, // three of the 21 spiral arms, about 120° apart
            far: +far.toFixed(3),
        };
    });
</script>

<div
    class="splash fixed inset-0 z-[60] flex justify-center bg-white {leaving ? 'is-leaving' : ''}"
    role="presentation"
    onclick={finish}
>
    <div class="relative w-full max-w-[480px] overflow-hidden">
        <div class="stage">
            <svg class="crowd" viewBox="0 0 360 360" aria-hidden="true">
                {#each DOTS as dot (dot.x + "," + dot.y)}
                    <g class="ripple" style="--f:{dot.far}">
                        <circle
                            class="dot"
                            cx={dot.x}
                            cy={dot.y}
                            r={dot.size}
                            fill={dot.gold ? "var(--color-secondary)" : "var(--color-primary)"}
                            style="--o:{dot.opacity}; --f:{dot.far}"
                        />
                    </g>
                {/each}
            </svg>
            <img
                src="/logo.png"
                alt="شعار وزارة العمل والشؤون الاجتماعية"
                draggable="false"
                class="emblem object-contain"
            />
        </div>

        <div class="words px-gutter text-center">
            <span class="line" aria-hidden="true"></span>
            <h1 class="name-mask text-title-1 text-on-surface">
                <span class="name">{appConfig.metadata.ministryName}</span>
            </h1>
            <p class="country mt-1.5 text-body text-on-surface-variant">{appConfig.metadata.country}</p>
        </div>
    </div>
</div>

<style>
    .splash {
        --stage: min(94vw, 372px, 52vh);
        transition: opacity 300ms var(--ease-standard) 260ms;
    }
    .stage {
        position: absolute;
        left: 50%;
        top: 41%;
        width: var(--stage);
        height: var(--stage);
        transform: translate(-50%, -50%);
    }
    .crowd {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
        animation: gather 2000ms cubic-bezier(0.16, 0.75, 0.2, 1) both;
    }
    .dot {
        opacity: var(--o);
        transform-box: fill-box;
        transform-origin: center;
        animation: seed 700ms var(--ease-decelerate) calc(120ms + var(--f) * 900ms) both;
    }
    /* One soft breath that travels from the emblem to the rim. */
    .ripple {
        animation: ripple 700ms ease-in-out calc(1350ms + var(--f) * 700ms) 1;
    }
    .emblem {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 35%;
        height: 35%;
        translate: -50% -50%;
        animation: arrive 900ms var(--ease-decelerate) 100ms both;
    }
    .words {
        position: absolute;
        inset-inline: 0;
        top: calc(41% + var(--stage) / 2 + 26px);
        transition: opacity 260ms var(--ease-standard);
    }
    .line {
        display: block;
        width: 56px;
        height: 2px;
        margin: 0 auto 14px;
        border-radius: 1px;
        background: var(--color-secondary);
        animation: open 800ms var(--ease-decelerate) 1050ms both;
    }
    .name-mask {
        overflow: hidden;
        padding-bottom: 4px;
    }
    .name {
        display: block;
        animation: rise 800ms var(--ease-decelerate) 1250ms both;
    }
    .country {
        animation: fade 600ms var(--ease-standard) 1700ms both;
    }

    .is-leaving {
        opacity: 0;
        pointer-events: none;
    }
    .is-leaving .crowd {
        animation: part 560ms var(--ease-accelerate) both;
    }
    .is-leaving .emblem {
        animation: away 420ms var(--ease-standard) both;
    }
    .is-leaving .words {
        opacity: 0;
    }

    @keyframes gather {
        from {
            transform: rotate(-70deg) scale(1.3);
        }
    }
    @keyframes seed {
        from {
            opacity: 0;
            transform: scale(0);
        }
    }
    @keyframes ripple {
        50% {
            opacity: 0.35;
        }
    }
    @keyframes arrive {
        from {
            opacity: 0;
            scale: 0.86;
        }
    }
    @keyframes open {
        from {
            transform: scaleX(0);
        }
    }
    @keyframes rise {
        from {
            transform: translateY(110%);
        }
    }
    @keyframes fade {
        from {
            opacity: 0;
        }
    }
    @keyframes part {
        to {
            transform: rotate(18deg) scale(1.7);
            opacity: 0;
        }
    }
    @keyframes away {
        to {
            opacity: 0;
            scale: 0.94;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .crowd,
        .dot,
        .ripple,
        .emblem,
        .line,
        .name,
        .country,
        .is-leaving .crowd,
        .is-leaving .emblem {
            animation: none;
        }
        .splash {
            transition: opacity 140ms linear;
        }
    }
</style>
