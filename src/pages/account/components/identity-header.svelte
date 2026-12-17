<script lang="ts">
    /**
     * Identity header, compact: a portrait tile sitting on a soft breathing blob (with a light
     * sweep), the name with its drawn underline and the phone number beside it. Behind them: a
     * drifting light sky with small dots and diamonds twinkling, and liquid waves flowing into the page. While the page scrolls it eases away (transform/opacity only)
     * and a compact bar takes over (see account page).
     */
    import { prefersReducedMotion } from "svelte/motion";
    import AppIcon from "@/components/app-icon.svelte";
    import type { UserProfile } from "@/types/profile";
    import { displayName } from "../helpers/identity";

    interface Props {
        profile: UserProfile;
        /** 0 → 1 while the header scrolls away. */
        collapse: number;
    }

    let { profile, collapse }: Props = $props();

    /* Dots: left / top in %, size in px. Kept clear of the name. */
    const sparkles = [
        { x: 31, y: 5, size: 5, diamond: false },
        { x: 61, y: 7, size: 6, diamond: true },
        { x: 9, y: 78, size: 7, diamond: true },
        { x: 95, y: 74, size: 5, diamond: false },
        { x: 20, y: 30, size: 3, diamond: false },
    ];

    /* One wave is 390 wide and drawn twice, so sliding by half the width loops seamlessly. */
    const wave = (y: number, h: number) =>
        `M0 ${y} c 65 ${-h}, 130 ${-h}, 195 0 s 130 ${h}, 195 0 c 65 ${-h}, 130 ${-h}, 195 0 s 130 ${h}, 195 0 V 81 H 0 Z`;
    const waves = [
        { name: "back", d: wave(24, 22) },
        { name: "mid", d: wave(36, 18) },
        { name: "front", d: wave(54, 14) },
    ];

    const c = $derived(prefersReducedMotion.current ? 0 : collapse);
</script>

<header class="identity">
    <div class="backdrop" aria-hidden="true">
        <span class="pool pool-a"></span>
        <span class="pool pool-b"></span>
        {#each sparkles as sparkle, i (i)}
            <span
                class="sparkle"
                class:diamond={sparkle.diamond}
                style:left="{sparkle.x}%"
                style:top="{sparkle.y}%"
                style:width="{sparkle.size}px"
                style:--i={i}
            ></span>
        {/each}
    </div>

    <div
        class="content"
        style:transform="translate3d(0, {c * 40}px, 0) scale({1 - c * 0.12})"
        style:opacity={1 - c * 0.9}
    >
        <div class="portrait">
            <span class="blob" aria-hidden="true"></span>
            <span class="tile">
                <span class="user-icon" aria-hidden="true"><AppIcon name="user" size={42} weight="regular" /></span>
                <span class="shine" aria-hidden="true"></span>
            </span>
        </div>

        <div class="who">
            <h1 class="name">
                {displayName(profile.fullName)}
                <svg class="swash" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 8 C 30 2, 70 2, 97 7" pathLength="100" />
                </svg>
            </h1>
            {#if profile.phone}
                <p class="phone">
                    <span class="phone-icon" aria-hidden="true"><AppIcon name="phone" size={13} weight="fill" /></span>
                    <span dir="ltr">{profile.phone}</span>
                </p>
            {/if}
        </div>
    </div>

    <!-- liquid waves: two tinted layers, then one in the page colour -->
    <div class="sea" aria-hidden="true">
        {#each waves as layer (layer.name)}
            <svg class="liquid liquid-{layer.name}" viewBox="0 0 780 80" preserveAspectRatio="none"
                ><path d={layer.d} /></svg
            >
        {/each}
    </div>
</header>

<style>
    .identity {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        padding: 30px 20px 96px;
        color: var(--color-on-surface);
    }

    .content {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        gap: 22px;
        transform-origin: center top;
        will-change: transform, opacity;
    }

    /* ── portrait: the tile sits on a soft blob that slowly breathes ── */
    .portrait {
        position: relative;
        flex-shrink: 0;
        width: 76px;
        height: 76px;
        animation: portrait-in 700ms var(--ease-spring) backwards;
    }

    .blob {
        position: absolute;
        inset: -8px -7px -9px -9px;
        border-radius: 46% 54% 42% 58% / 52% 44% 56% 48%;
        background: color-mix(in srgb, var(--color-primary) 30%, transparent);
        animation: blob 8s ease-in-out infinite alternate;
    }

    .tile {
        position: absolute;
        inset: 0;
        border-radius: 22px;
        display: grid;
        place-items: center;
        overflow: hidden;
        color: var(--color-on-primary);
        background:
            radial-gradient(circle at 28% 18%, rgb(255 255 255 / 0.32), transparent 58%),
            linear-gradient(150deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 45%, black));
        box-shadow: 0 10px 24px -14px color-mix(in srgb, var(--color-primary) 70%, transparent);
    }

    .user-icon {
        display: flex;
        animation: icon-in 620ms var(--ease-spring) 260ms backwards;
    }

    .shine {
        position: absolute;
        inset: 0;
        background: linear-gradient(115deg, transparent 38%, rgb(255 255 255 / 0.38) 50%, transparent 62%);
        transform: translateX(-130%);
        animation: shine 5.5s ease-in-out 1.4s infinite;
    }

    /* ── name and phone ── */
    .who {
        min-width: 0;
    }

    .name {
        position: relative;
        width: fit-content;
        max-width: 100%;
        margin: 0;
        font-size: 1.45rem;
        line-height: 1.3;
        font-weight: 800;
        overflow-wrap: anywhere;
        animation: rise 600ms var(--ease-decelerate) 180ms backwards;
    }

    .swash {
        position: absolute;
        inset-inline: -2px;
        bottom: -9px;
        width: calc(100% + 4px);
        height: 12px;
        fill: none;
        stroke: var(--color-secondary);
        stroke-width: 3.5;
        stroke-linecap: round;
    }

    .swash path {
        stroke-dasharray: 100;
        stroke-dashoffset: 100;
        animation: draw 700ms var(--ease-decelerate) 520ms forwards;
    }

    .phone {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 16px 0 0;
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: var(--color-on-surface-variant);
        font-variant-numeric: tabular-nums;
        animation: rise 600ms var(--ease-decelerate) 420ms backwards;
    }

    .phone-icon {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border-radius: 9px;
        color: var(--color-primary);
        background: var(--color-surface-container);
        box-shadow: 0 2px 6px -3px color-mix(in srgb, var(--color-primary) 35%, transparent);
    }

    /* ── backdrop ── */
    .backdrop {
        position: absolute;
        inset: 0;
        z-index: 0;
        overflow: hidden;
        background: linear-gradient(
            200deg,
            var(--color-primary-container),
            color-mix(in srgb, var(--color-primary-container) 45%, var(--color-surface)) 45%,
            var(--color-surface)
        );
        pointer-events: none;
    }

    .pool {
        position: absolute;
        border-radius: 50%;
    }

    .pool-a {
        top: -110px;
        right: -70px;
        width: 280px;
        height: 280px;
        background: radial-gradient(
            closest-side,
            color-mix(in srgb, var(--color-primary) 16%, transparent),
            transparent
        );
        animation: pool-a 9s ease-in-out infinite alternate;
    }

    .pool-b {
        bottom: -120px;
        left: -60px;
        width: 300px;
        height: 260px;
        background: radial-gradient(
            closest-side,
            color-mix(in srgb, var(--color-primary) 18%, transparent),
            transparent
        );
        animation: pool-b 11s ease-in-out infinite alternate;
    }

    .sparkle {
        position: absolute;
        aspect-ratio: 1;
        border-radius: 50%;
        background: color-mix(in srgb, var(--color-primary) 60%, transparent);
        animation: sparkle 5s ease-in-out infinite backwards;
        animation-delay: calc(var(--i) * 0.7s);
    }

    /* a few of them are small diamonds */
    .sparkle.diamond {
        border-radius: 1px;
        rotate: 45deg;
        background: var(--color-secondary);
    }

    /* ── liquid waves ── */
    .sea {
        position: absolute;
        z-index: 0;
        inset: auto 0 -1px;
        height: 80px;
        overflow: hidden;
        pointer-events: none;
    }

    .liquid {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 200%;
        max-width: none;
        height: 100%;
    }

    .liquid-back {
        fill: color-mix(in srgb, var(--color-primary) 14%, transparent);
        animation: flow 13s linear infinite;
    }

    .liquid-mid {
        fill: color-mix(in srgb, var(--color-primary) 20%, transparent);
        animation: flow 9s linear infinite reverse;
    }

    .liquid-front {
        fill: var(--color-surface);
        animation: flow 16s linear infinite;
    }

    @keyframes pool-a {
        to {
            translate: -60px 40px;
        }
    }

    @keyframes pool-b {
        to {
            translate: 70px -30px;
        }
    }

    @keyframes sparkle {
        0%,
        100% {
            opacity: 0.25;
            transform: translateY(4px) scale(0.6);
        }
        50% {
            opacity: 0.9;
            transform: translateY(-4px) scale(1);
        }
    }

    @keyframes flow {
        to {
            transform: translateX(-50%);
        }
    }

    @keyframes portrait-in {
        from {
            opacity: 0;
            scale: 0.6;
        }
    }

    @keyframes blob {
        to {
            border-radius: 56% 44% 54% 46% / 44% 56% 46% 54%;
            rotate: 10deg;
        }
    }

    @keyframes icon-in {
        from {
            opacity: 0;
            scale: 0.3;
        }
    }

    @keyframes shine {
        0% {
            transform: translateX(-130%);
        }
        30%,
        100% {
            transform: translateX(130%);
        }
    }

    @keyframes rise {
        from {
            opacity: 0;
            translate: 0 10px;
        }
    }

    @keyframes draw {
        to {
            stroke-dashoffset: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .pool,
        .liquid,
        .sparkle,
        .portrait,
        .user-icon,
        .shine,
        .name,
        .phone,
        .swash path,
        .blob {
            animation: none;
        }
        .swash path {
            stroke-dashoffset: 0;
        }
    }
</style>
