<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import NumberNode from "@/components/ui/number-node.svelte";
    import PageBanner from "@/components/ui/page-banner.svelte";
    import { appConfig } from "@/config/app.config";
    import { DEMO_FAQS } from "@/config/demo/content.demo";
    import { reducedMotion } from "@/utils/motion";
    import { haptic } from "@/utils/superqi.util";

    /*
     * Help centre: a "need help?" card (a voice line drifting under it, a round dial with
     * soft halos), then the frequently asked questions. Opening a question tints the card,
     * the plus folds into a minus, and a reply bubble from the support headset shows after
     * a short typing pause. One answer is open at a time.
     */
    const phone = appConfig.support.phone;
    const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

    let openId = $state<string | null>(null);
    /** The answer that is still "being typed" (a short dots pause before the reply shows). */
    let typingId = $state<string | null>(null);
    let typingTimer: ReturnType<typeof setTimeout> | undefined;

    function toggle(id: string) {
        haptic("light");
        openId = openId === id ? null : id;
        clearTimeout(typingTimer);
        typingId = null;
        if (openId && !reducedMotion()) {
            typingId = openId;
            typingTimer = setTimeout(() => (typingId = null), 700);
        }
    }

    $effect(() => () => clearTimeout(typingTimer));
</script>

<div class="px-gutter pt-5">
    <PageBanner title="مركز" accent="المساعدة" description="إجابات سريعة" />
</div>

<div class="body">
    <section class="call-card" aria-label="تواصل معنا">
        <!-- a calm voice line drifts across the card, as if the line is already open -->
        <svg class="voice" viewBox="0 0 360 60" preserveAspectRatio="none" aria-hidden="true">
            <path
                class="wave w1"
                d="M0,34 C30,22 50,46 80,34 S130,22 160,34 S210,46 240,34 S290,22 320,34 S350,40 360,34"
            />
            <path class="wave w2" d="M0,40 C40,30 60,50 100,40 S160,30 200,40 S260,50 300,40 S340,32 360,40" />
        </svg>

        <div class="call-text">
            <span class="eyebrow"><i class="live" aria-hidden="true"></i>خط المساعدة</span>
            <h2>هل لديك مشكلة؟</h2>
            <p>اتصل بنا وسنساعدك في حلها</p>
            {#if phone}<span class="number" dir="ltr">{phone}</span>{/if}
        </div>

        <!-- dials the support line once VITE_SUPPORT_PHONE is set; until then it only looks the part -->
        <a
            class="call"
            href={phone ? phoneHref : undefined}
            role={phone ? undefined : "link"}
            aria-disabled={phone ? undefined : "true"}
            aria-label="اتصل بنا"
            onclick={() => haptic("light")}
        >
            <span class="dial">
                <span class="halo" aria-hidden="true"><i></i><i></i></span>
                <span class="handset"><AppIcon name="phone" size={22} weight="fill" /></span>
            </span>
            <span class="call-label">اتصل بنا</span>
        </a>
    </section>

    <ul class="faqs" aria-label="الأسئلة الشائعة">
        {#each DEMO_FAQS as faq, i (faq.id)}
            {@const open = openId === faq.id}
            <li class="faq" class:open style:--i={i}>
                <button
                    type="button"
                    class="question"
                    aria-expanded={open}
                    aria-controls="answer-{faq.id}"
                    onclick={() => toggle(faq.id)}
                >
                    <NumberNode value={i + 1} index={i} {open} arc="teal" />
                    <span class="q-text">{faq.question}</span>
                    <span class="toggle" aria-hidden="true"><i class="bar"></i><i class="bar upright"></i></span>
                </button>
                <div class="drawer" id="answer-{faq.id}" role="region" aria-label={faq.question} inert={!open}>
                    <div class="drawer-inner">
                        <div class="reply">
                            <span class="avatar" aria-hidden="true"
                                ><AppIcon name="headset" size={20} weight="bold" /></span
                            >
                            <div class="bubble" class:typing={typingId === faq.id}>
                                <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
                                <p class="answer">{faq.answer}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </li>
        {/each}
    </ul>
</div>

<style>
    .body {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 20px 16px 32px;
    }

    /* ── "need help?" card: an open line, a voice wave and a dial ── */
    .call-card {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 18px 18px 22px;
        border-radius: var(--radius-card);
        background:
            radial-gradient(
                120% 140% at 0% 50%,
                color-mix(in srgb, var(--color-primary-container) 45%, transparent) 0%,
                transparent 60%
            ),
            var(--color-surface-container);
        border: 1px solid color-mix(in srgb, var(--color-primary) 14%, transparent);
        box-shadow: 0 14px 32px -24px color-mix(in srgb, var(--color-primary) 60%, black);
        animation: rise 600ms var(--ease-decelerate) backwards;
    }

    .voice {
        position: absolute;
        z-index: -1;
        inset-inline: 0;
        bottom: 0;
        width: 100%;
        height: 56px;
        overflow: visible;
    }

    .wave {
        fill: none;
        stroke-linecap: round;
        stroke-dasharray: 6 10;
        animation: flow 9s linear infinite;
    }

    .w1 {
        stroke: color-mix(in srgb, var(--color-primary) 30%, transparent);
        stroke-width: 1.4;
    }

    .w2 {
        stroke: color-mix(in srgb, var(--color-primary) 18%, transparent);
        stroke-width: 1;
        animation-duration: 13s;
        animation-direction: reverse;
    }

    .call-text {
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
    }

    .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 6px;
        font-size: 0.7rem;
        font-weight: 700;
        color: var(--color-primary);
        animation: rise 600ms var(--ease-decelerate) 120ms backwards;
    }

    /* a small dot that breathes: someone is on the other end */
    .live {
        position: relative;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--color-success);
    }

    .live::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: var(--color-success);
        animation: breathe 2.4s ease-out infinite;
    }

    .call-text h2 {
        margin: 0 0 2px;
        font-size: 1.05rem;
        font-weight: 800;
        color: var(--color-on-surface);
        animation: rise 600ms var(--ease-decelerate) 180ms backwards;
    }

    .call-text p {
        margin: 0;
        font-size: 0.8rem;
        line-height: 1.7;
        color: var(--color-on-surface-variant);
        animation: rise 600ms var(--ease-decelerate) 240ms backwards;
    }

    .number {
        margin-top: 8px;
        padding: 3px 10px;
        border-radius: var(--radius-pill);
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        font-variant-numeric: tabular-nums;
        color: var(--color-primary);
        background: color-mix(in srgb, var(--color-primary-container) 45%, transparent);
        border: 1px solid color-mix(in srgb, var(--color-primary) 14%, transparent);
        animation: rise 600ms var(--ease-decelerate) 300ms backwards;
    }

    .call {
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        text-decoration: none;
        -webkit-tap-highlight-color: transparent;
        animation: pop 700ms var(--ease-spring) 260ms backwards;
    }

    .dial {
        position: relative;
        isolation: isolate;
        display: grid;
        place-items: center;
        width: 58px;
        height: 58px;
        border-radius: 50%;
        color: var(--color-on-primary);
        background: linear-gradient(150deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, black));
        box-shadow:
            0 12px 22px -10px color-mix(in srgb, var(--color-primary) 75%, transparent),
            inset 0 1px 0 rgb(255 255 255 / 0.25);
        transition: scale var(--duration-base) var(--ease-spring);
    }

    /* the handset gives a short ring now and then */
    .handset {
        display: grid;
        animation: buzz 4.8s ease-in-out 1.2s infinite;
    }

    .call:active .dial {
        scale: 0.92;
    }

    .call:focus-visible {
        outline: none;
    }

    .call:focus-visible .dial {
        outline: 2px solid var(--color-primary);
        outline-offset: 4px;
    }

    .call-label {
        font-size: 0.78rem;
        font-weight: 800;
        color: var(--color-primary);
    }

    /* two soft halos keep spreading from the dial */
    .halo i {
        position: absolute;
        z-index: -1;
        inset: 0;
        border-radius: 50%;
        background: color-mix(in srgb, var(--color-primary) 30%, transparent);
        animation: halo 3s var(--ease-decelerate) infinite;
    }

    .halo i:last-child {
        animation-delay: 1.5s;
    }

    /* ── questions ── */
    .faqs {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .faq {
        overflow: hidden;
        border-radius: var(--radius-card);
        background: var(--color-surface-container);
        border: 1px solid color-mix(in srgb, var(--color-primary) 14%, transparent);
        transition:
            border-color 400ms ease,
            box-shadow 400ms ease;
        animation: rise 600ms var(--ease-decelerate) backwards;
        animation-delay: calc(80ms + min(var(--i), 7) * 50ms);
    }

    .faq.open {
        border-color: color-mix(in srgb, var(--color-primary) 35%, transparent);
        box-shadow: 0 14px 32px -22px color-mix(in srgb, var(--color-primary) 60%, black);
    }

    .question {
        display: flex;
        align-items: center;
        gap: 18px;
        width: 100%;
        min-height: 68px;
        padding: 10px 14px;
        padding-inline-start: 22px;
        border: none;
        background: var(--color-surface-container);
        font: inherit;
        text-align: start;
        color: var(--color-on-surface);
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
    }

    .open .question {
        border-bottom: 1px solid color-mix(in srgb, var(--color-primary) 18%, transparent);
    }

    .question:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: -2px;
        border-radius: var(--radius-card);
    }

    .q-text {
        flex: 1;
        font-size: 0.92rem;
        font-weight: 800;
        line-height: 1.6;
    }

    /* plus whose upright bar folds away into a minus */
    .toggle {
        position: relative;
        flex-shrink: 0;
        width: 28px;
        height: 28px;
        transition: rotate 500ms var(--ease-spring);
    }

    .bar {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 12px;
        height: 1.6px;
        margin-left: -6px;
        margin-top: -0.8px;
        border-radius: 2px;
        background: var(--color-primary);
        transition:
            rotate 450ms var(--ease-spring),
            scale 450ms var(--ease-spring);
    }

    .bar.upright {
        rotate: 90deg;
    }

    .open .toggle {
        rotate: 180deg;
    }

    .open .bar.upright {
        rotate: 180deg;
        scale: 0 1;
    }

    /* smooth open/close without measuring heights */
    .drawer {
        display: grid;
        grid-template-rows: 0fr;
        background: color-mix(in srgb, var(--color-primary-container) 35%, var(--color-surface-container));
        transition: grid-template-rows 480ms var(--ease-decelerate);
    }

    .open .drawer {
        grid-template-rows: 1fr;
    }

    .drawer-inner {
        min-height: 0;
        overflow: hidden;
    }

    /* the support headset replies in a white bubble */
    .reply {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 14px 14px 16px;
        opacity: 0;
        translate: 0 -6px;
        transition:
            opacity 300ms ease,
            translate 400ms var(--ease-decelerate);
    }

    .open .reply {
        opacity: 1;
        translate: 0 0;
        transition-delay: 120ms;
    }

    .avatar {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        color: var(--color-primary);
        background: var(--color-primary-container);
        border: 1px solid color-mix(in srgb, var(--color-primary) 22%, transparent);
        box-shadow: 0 0 0 4px rgb(255 255 255 / 0.7);
    }

    .bubble {
        position: relative;
        flex: 1;
        min-width: 0;
        min-height: 44px;
        padding: 10px 14px;
        border-radius: 12px;
        border-start-start-radius: 4px; /* points at the headset */
        background: var(--color-surface-container);
        box-shadow: 0 6px 16px -12px color-mix(in srgb, var(--color-primary) 55%, black);
    }

    .answer {
        margin: 0;
        font-size: 0.87rem;
        line-height: 1.95;
        color: var(--color-on-surface);
        transition: opacity 360ms ease;
    }

    /* typing dots, shown for a moment before the answer */
    .dots {
        position: absolute;
        inset-inline-end: 14px;
        top: 50%;
        display: flex;
        gap: 4px;
        translate: 0 -50%;
        opacity: 0;
        transition: opacity 200ms ease;
        pointer-events: none;
    }

    .dots i {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--color-primary);
        animation: dot 900ms ease-in-out infinite;
    }

    .dots i:nth-child(2) {
        animation-delay: 150ms;
    }

    .dots i:nth-child(3) {
        animation-delay: 300ms;
    }

    .typing .dots {
        opacity: 1;
    }

    .typing .answer {
        opacity: 0;
    }

    @keyframes flow {
        to {
            stroke-dashoffset: -160;
        }
    }

    @keyframes breathe {
        to {
            scale: 2.6;
            opacity: 0;
        }
    }

    @keyframes pop {
        from {
            opacity: 0;
            scale: 0.6;
        }
    }

    @keyframes halo {
        from {
            scale: 1;
            opacity: 0.9;
        }
        to {
            scale: 1.7;
            opacity: 0;
        }
    }

    @keyframes buzz {
        0%,
        78%,
        100% {
            rotate: 0deg;
        }
        81% {
            rotate: -14deg;
        }
        84% {
            rotate: 12deg;
        }
        87% {
            rotate: -10deg;
        }
        90% {
            rotate: 6deg;
        }
        93% {
            rotate: 0deg;
        }
    }

    @keyframes dot {
        0%,
        100% {
            translate: 0 0;
            opacity: 0.4;
        }
        40% {
            translate: 0 -4px;
            opacity: 1;
        }
    }

    @keyframes rise {
        from {
            opacity: 0;
            translate: 0 10px;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .call-card,
        .faq,
        .drawer,
        .reply,
        .toggle,
        .bar,
        .answer,
        .dots i,
        .wave,
        .live::after,
        .eyebrow,
        .call-text h2,
        .call-text p,
        .number,
        .call,
        .handset,
        .halo i {
            animation: none;
            transition: none;
        }
        .halo {
            display: none;
        }
    }
</style>
