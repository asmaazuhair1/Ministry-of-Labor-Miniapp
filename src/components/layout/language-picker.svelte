<script lang="ts">
    import LatticePattern from "@/assets/patterns/lattice-pattern.svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { appConfig } from "@/config/app.config";
    import { setLanguage, type AppLanguage } from "@/store/language-state";
    import { reducedMotion } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * First-launch language picker, in the ministry's own look: a light page with a
     * faint shanasheel lattice, the emblem inside the splash's sunflower crowd of
     * teal and gold dots (they gather in, then drift round very slowly), a gold "welcome", the platform name, a short divider, then
     * two language cards (letter tile, name, Latin subtitle, arrow). Everything
     * enters in sequence once the splash has gone (`delay`), and the page lifts
     * away after a choice. Transform/opacity only; static under reduced motion.
     */
    interface Props {
        /** Wait before the entrance plays (ms) — e.g. while the splash is still up. */
        delay?: number;
        onDone: () => void;
    }
    const { delay = 0, onDone }: Props = $props();

    const OPTIONS: { id: AppLanguage; letter: string; name: string; latin: string }[] = [
        { id: "ar", letter: "ع", name: "العربية", latin: "ARABIC" },
        { id: "ku", letter: "ک", name: "کوردی", latin: "KURDISH · SORANI" },
    ];

    /* The splash's sunflower spiral (360×360 box); the first seeds are left out for the emblem. */
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));
    const STEP = 10.2;
    const FIRST = 66;
    const COUNT = 210;
    const DOTS = Array.from({ length: COUNT }, (_, k) => {
        const n = FIRST + k;
        const r = STEP * Math.sqrt(n);
        const a = n * GOLDEN;
        const far = k / (COUNT - 1);
        return {
            x: +(180 + r * Math.cos(a)).toFixed(2),
            y: +(180 + r * Math.sin(a)).toFixed(2),
            size: +(3.3 - far * 2.1).toFixed(2),
            opacity: +(1 - far * 0.82).toFixed(2),
            gold: n % 7 === 0,
            far: +far.toFixed(3),
        };
    });

    let picked = $state<AppLanguage | null>(null);

    function choose(lang: AppLanguage) {
        if (picked) return;
        haptic("light");
        picked = lang;
        setLanguage(lang);
        setTimeout(onDone, reducedMotion() ? 0 : 420);
    }
</script>

<div
    class="picker fixed inset-0 z-[55] flex justify-center overflow-y-auto bg-surface {picked ? 'is-leaving' : ''}"
    style="--start: {delay}ms"
    role="dialog"
    aria-modal="true"
    aria-labelledby="language-title"
>
    <LatticePattern tile={36} class="pointer-events-none fixed inset-0 w-full h-full text-primary opacity-[0.05]" />

    <div
        class="relative flex w-full max-w-[480px] flex-col items-center px-gutter pt-[max(48px,env(safe-area-inset-top))] pb-[max(32px,env(safe-area-inset-bottom))]"
    >
        <!-- Seal: the emblem inside the splash's sunflower crowd of dots -->
        <div class="seal relative w-[240px] h-[240px]" aria-hidden="true">
            <svg viewBox="0 0 360 360" class="crowd absolute inset-0 w-full h-full overflow-visible">
                {#each DOTS as dot (dot.x + "," + dot.y)}
                    <circle
                        class="dot"
                        cx={dot.x}
                        cy={dot.y}
                        r={dot.size}
                        fill={dot.gold ? "var(--color-secondary)" : "var(--color-primary)"}
                        style="--o:{dot.opacity}; --f:{dot.far}"
                    />
                {/each}
            </svg>
            <img
                src="/logo.png"
                alt=""
                class="logo absolute top-1/2 left-1/2 w-[35%] h-[35%] -translate-x-1/2 -translate-y-1/2 object-contain"
            />
        </div>

        <!-- Welcome -->
        <p class="step mt-7 text-label text-secondary" style="--d: 0">مرحباً بك</p>
        <h1 id="language-title" class="step mt-1.5 text-center text-title-2 text-on-surface" style="--d: 1">
            في منصة {appConfig.metadata.ministryName}
        </h1>
        <span class="step mt-4 flex items-center gap-2" style="--d: 2" aria-hidden="true">
            <span class="h-px w-10 bg-outline-variant"></span>
            <span class="h-1.5 w-1.5 rotate-45 bg-secondary"></span>
            <span class="h-px w-10 bg-outline-variant"></span>
        </span>
        <p class="step mt-3 text-body text-on-surface-variant" style="--d: 3">اختر لغتك للاستمرار</p>

        <!-- Language cards -->
        <ul class="mt-7 flex w-full flex-col gap-3">
            {#each OPTIONS as option, i (option.id)}
                {@const chosen = picked === option.id}
                <li class="step" style="--d: {4 + i}">
                    <button
                        type="button"
                        onclick={() => choose(option.id)}
                        lang={option.id === "ar" ? "ar" : "ckb"}
                        class="pressable group relative flex w-full items-center gap-3 overflow-hidden rounded-card border bg-surface-container p-4 text-start shadow-e1 active:shadow-none {chosen
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-outline-variant'}"
                    >
                        <!-- Faint arch watermark -->
                        <span
                            class="pointer-events-none absolute -end-6 -bottom-12 w-20 h-24 shape-arch bg-primary-container/35"
                            aria-hidden="true"
                        ></span>
                        <span
                            class="relative grid w-14 h-14 shrink-0 place-items-center rounded-frame text-title-1 transition-colors duration-[var(--duration-base)] {chosen
                                ? 'bg-primary text-on-primary'
                                : 'bg-primary-container text-primary'}"
                            aria-hidden="true">{option.letter}</span
                        >
                        <span class="relative min-w-0 flex-1">
                            <span class="block text-title-2 text-on-surface">{option.name}</span>
                            <span
                                class="mt-0.5 block truncate text-caption font-bold tracking-[0.08em] text-on-surface-muted"
                                dir="ltr"
                                style="text-align: end">{option.latin}</span
                            >
                        </span>
                        <span
                            class="relative grid w-9 h-9 shrink-0 place-items-center rounded-full transition-colors duration-[var(--duration-base)] {chosen
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container-high text-on-surface-variant group-active:bg-primary-container'}"
                            aria-hidden="true"
                        >
                            <AppIcon name={chosen ? "check-circle" : "caret-left"} size={16} weight="bold" />
                        </span>
                    </button>
                </li>
            {/each}
        </ul>
    </div>
</div>

<style>
    /* Entrance — every delay is offset by --start (the splash's remaining time). */
    .picker {
        animation: fade var(--duration-base) var(--ease-standard) var(--start) both;
        transition:
            opacity var(--duration-slow) var(--ease-accelerate),
            transform var(--duration-slow) var(--ease-accelerate);
    }
    .picker.is-leaving {
        opacity: 0;
        transform: translateY(-16px);
        pointer-events: none;
    }
    .crowd {
        transform-origin: center;
        animation:
            gather 2000ms cubic-bezier(0.16, 0.75, 0.2, 1) calc(var(--start) + 60ms) both,
            drift 120s linear calc(var(--start) + 2060ms) infinite;
    }
    .dot {
        opacity: var(--o);
        transform-box: fill-box;
        transform-origin: center;
        animation: seed 700ms var(--ease-decelerate) calc(var(--start) + 120ms + var(--f) * 900ms) both;
    }
    .logo {
        animation: arrive 900ms var(--ease-decelerate) calc(var(--start) + 100ms) both;
    }
    .step {
        animation: rise var(--duration-slow) var(--ease-decelerate) both;
        animation-delay: calc(var(--start) + 380ms + var(--d) * 70ms);
    }

    @keyframes fade {
        from {
            opacity: 0;
        }
    }
    @keyframes gather {
        from {
            transform: rotate(-70deg) scale(1.3);
        }
    }
    @keyframes drift {
        to {
            transform: rotate(360deg);
        }
    }
    @keyframes seed {
        from {
            opacity: 0;
            transform: scale(0);
        }
    }
    @keyframes arrive {
        from {
            opacity: 0;
            scale: 0.86;
        }
    }
    @keyframes rise {
        from {
            opacity: 0;
            transform: translateY(14px);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .picker,
        .crowd,
        .dot,
        .logo,
        .step {
            animation: none;
        }
        .picker {
            transition: none;
        }
    }
</style>
