<script lang="ts">
    import { reducedMotion } from "@/utils/motion";

    /*
     * The fees notice at the foot of a service form. The official fee is a settled stack
     * of Iraqi dinar notes; the app behind it counts down to "0" and gets its tick. Now and
     * then an extra note leaves the phone, and dissolves before it can reach the stack.
     * Nothing moves until the card is on screen.
     *
     * NOTES: back to front, how far each is raised and turned. They are drawn in the app's
     * own style, not copied from a real note.
     */
    const NOTES = [
        { lift: 13, turn: 7 },
        { lift: 6, turn: -5 },
        { lift: 0, turn: 0 },
    ];
    const DUST = [
        [-12, -7],
        [-4, -13],
        [7, -11],
        [13, -3],
        [3, 9],
    ];

    let seen = $state(false);

    function watch(node: HTMLElement) {
        if (reducedMotion() || typeof IntersectionObserver === "undefined") {
            seen = true;
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    seen = true;
                    io.disconnect();
                }
            },
            { threshold: 0.6 },
        );
        io.observe(node);
        return { destroy: () => io.disconnect() };
    }
</script>

<aside
    use:watch
    class="notice mt-6 flex items-stretch gap-3 p-2 pe-4 {seen ? 'is-seen' : ''}"
    aria-label="تنويه بشأن الرسوم"
>
    <div class="scene" aria-hidden="true">
        <svg viewBox="0 0 120 120" fill="none">
            <!-- the extra note: leaves the phone, dissolves above the stack -->
            <g class="drift">
                <g class="lift">
                    <rect class="ghost" x="-15" y="-8" width="30" height="16" rx="3" />
                    {#each DUST as [x, y], i (i)}
                        <circle class="dust" r={i % 2 ? 1.5 : 2} style="--x:{x}px; --y:{y}px" />
                    {/each}
                </g>
            </g>

            <!-- the app: its counter always lands on 0 -->
            <g class="phone">
                <rect class="body" x="58" y="14" width="46" height="78" rx="9" />
                <rect class="screen" x="62" y="18" width="38" height="70" rx="6" />
                <path class="speaker" d="M77 23h8" />
                <svg x="62" y="26" width="38" height="36" viewBox="0 0 38 36">
                    <g class="reel">
                        {#each [0, 1, 2, 3] as digit (digit)}
                            <text x="19" y={28 - digit * 42} text-anchor="middle">{digit}</text>
                        {/each}
                    </g>
                </svg>
            </g>

            <!-- the official fee: settled, never changes -->
            {#each NOTES as { lift, turn }, i (i)}
                <g class="note" style="--i:{i}">
                    <g transform="translate(47 {84 - lift * 0.8}) rotate({turn}) scale(0.8)">
                        <rect class="paper" x="-45" y="-25" width="90" height="50" rx="5" />
                        {#if i === NOTES.length - 1}
                            <rect class="frame" x="-40.5" y="-20.5" width="81" height="41" rx="2.5" />
                            <circle class="medal" r="15.5" />
                            <circle class="frame" r="12.75" />
                            <text class="dinar" y="4" text-anchor="middle">د.ع</text>
                            <g class="palm" transform="translate(28.5 0)">
                                <path d="M0 13C-1 7 -1 1 0 -5" />
                                <path d="M0 -5C-3 -9 -7 -8 -8 -3M0 -5C3 -9 7 -8 8 -3" />
                                <path d="M0 -5C-2 -12 -6 -13 -8 -10M0 -5C2 -12 6 -13 8 -10M0 -5V-14" />
                            </g>
                            <path class="frame" d="M-35 -9h13M-35 0h10M-35 9h13" />
                        {/if}
                    </g>
                </g>
            {/each}

            <g class="seal">
                <circle cx="99" cy="92" r="11" />
                <path pathLength="1" d="M94 92.5l3.5 3.5l6.5 -7" />
            </g>
        </svg>
    </div>

    <div class="min-w-0 flex-1 self-center py-1.5">
        <h2 class="text-[14px] leading-[22px] font-bold text-on-surface">تنويه بشأن الرسوم</h2>
        <p class="mt-0.5 text-[12px] leading-[20px] text-pretty text-on-surface-variant">
            الرسوم أو المبالغ الخاصة بالخدمات الإلكترونية محددة وفق قرار هيئة الرأي لعامي 2016 و2024، ولا تترتب أي رسوم
            أو مبالغ إضافية عن استخدام التطبيق.
        </p>
    </div>
</aside>

<style>
    .notice {
        --cycle: 7s;
        overflow: hidden;
        border-radius: var(--radius-card);
        border: 1px solid color-mix(in srgb, var(--color-secondary) 20%, var(--color-outline-variant));
        background: var(--color-surface-container);
    }
    .scene {
        display: grid;
        place-items: center;
        flex-shrink: 0;
        width: 112px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--color-secondary-container) 55%, var(--color-surface-container));
    }
    .scene > svg {
        width: 108px;
        height: 108px;
    }

    /* ---------- The official fee ---------- */
    .paper {
        fill: color-mix(in srgb, var(--color-secondary) 38%, white);
        stroke: color-mix(in srgb, var(--color-secondary) 85%, black);
        stroke-width: 1.25;
    }
    .frame {
        stroke: color-mix(in srgb, var(--color-secondary) 85%, black);
        stroke-width: 0.9;
        stroke-linecap: round;
        opacity: 0.6;
    }
    .medal {
        fill: color-mix(in srgb, var(--color-secondary-container) 70%, white);
    }
    .dinar {
        fill: color-mix(in srgb, var(--color-secondary) 62%, black);
        font-size: 13px;
        font-weight: 700;
    }
    .palm {
        stroke: color-mix(in srgb, var(--color-primary) 85%, black);
        stroke-width: 1.6;
        stroke-linecap: round;
    }
    .seal circle {
        fill: var(--color-primary);
        stroke: var(--color-surface-container);
        stroke-width: 2.5;
    }
    .seal path {
        stroke: var(--color-on-primary);
        stroke-width: 2.25;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1;
    }
    .seal {
        transform-box: fill-box;
        transform-origin: center;
    }

    /* ---------- The app ---------- */
    .body {
        fill: var(--color-primary);
    }
    .screen {
        fill: var(--color-surface-container);
    }
    .speaker {
        stroke: var(--color-outline);
        stroke-width: 2;
        stroke-linecap: round;
    }
    .reel text {
        fill: var(--color-primary);
        font-size: 32px;
        font-weight: 700;
    }

    /* ---------- The note that never lands ---------- */
    .ghost {
        stroke: var(--color-secondary);
        stroke-width: 1.5;
        stroke-dasharray: 4 3;
        fill: color-mix(in srgb, var(--color-surface-container) 60%, transparent);
        opacity: 0;
    }
    .dust {
        fill: var(--color-secondary);
        opacity: 0;
    }
    .drift {
        transform: translateX(81px);
    }
    .lift {
        transform: translateY(44px);
    }

    .notice:not(.is-seen) :is(.note, .seal, .phone) {
        opacity: 0;
    }
    .is-seen .note {
        animation: land 650ms var(--ease-spring) calc(var(--i) * 130ms) both;
    }
    .is-seen .seal {
        animation: pop 500ms var(--ease-spring) 1900ms both;
    }
    .is-seen .seal path {
        animation: draw 450ms var(--ease-standard) 2150ms both;
    }
    .is-seen .phone {
        animation: rise 700ms var(--ease-decelerate) 500ms both;
    }
    .is-seen .reel {
        animation: roll 1300ms var(--ease-standard) 900ms both;
    }
    .is-seen .drift {
        animation: drift var(--cycle) linear 2600ms infinite both;
    }
    .is-seen .lift {
        animation: lift var(--cycle) var(--ease-decelerate) 2600ms infinite both;
    }
    .is-seen .ghost {
        animation: ghost var(--cycle) ease 2600ms infinite both;
    }
    .is-seen .dust {
        animation: dust var(--cycle) var(--ease-decelerate) 2600ms infinite both;
    }

    @keyframes land {
        from {
            opacity: 0;
            transform: translateY(-34px);
        }
    }
    @keyframes pop {
        from {
            opacity: 0;
            transform: scale(0.2) rotate(-90deg);
        }
    }
    @keyframes rise {
        from {
            opacity: 0;
            transform: translateY(22px);
        }
    }
    @keyframes roll {
        from {
            transform: translateY(126px);
        }
    }
    @keyframes draw {
        from {
            stroke-dashoffset: 1;
        }
        to {
            stroke-dashoffset: 0;
        }
    }
    @keyframes drift {
        0% {
            transform: translateX(81px);
        }
        38%,
        100% {
            transform: translateX(34px);
        }
    }
    @keyframes lift {
        0% {
            transform: translateY(44px);
        }
        24%,
        100% {
            transform: translateY(27px);
        }
    }
    @keyframes ghost {
        0% {
            opacity: 0;
        }
        8%,
        30% {
            opacity: 1;
        }
        39%,
        100% {
            opacity: 0;
        }
    }
    @keyframes dust {
        0%,
        33% {
            opacity: 0;
            transform: none;
        }
        37% {
            opacity: 0.9;
        }
        54%,
        100% {
            opacity: 0;
            transform: translate(var(--x), var(--y));
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .notice :is(.note, .seal, .phone, .reel, .seal path, .drift, .lift, .ghost, .dust) {
            animation: none;
        }
    }
</style>
