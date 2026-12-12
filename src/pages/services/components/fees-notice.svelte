<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { reducedMotion } from "@/utils/motion";

    /*
     * The fees notice at the foot of a service form. It waits until it is read:
     * when it scrolls into view the gold edge grows down the card, then a marker
     * sweeps under the one sentence that matters — the app itself costs nothing.
     */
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
    class="notice relative mt-6 overflow-hidden p-4 ps-5 {seen ? 'is-seen' : ''}"
    aria-label="تنويه بشأن الرسوم"
>
    <span class="edge" aria-hidden="true"></span>
    <div class="flex items-center gap-3">
        <span class="seal" aria-hidden="true"><AppIcon name="info" size={20} weight="bold" /></span>
        <h2 class="text-[16px] leading-[24px] font-bold text-on-surface">تنويه بشأن الرسوم</h2>
    </div>
    <p class="mt-3 text-[14px] leading-[28px] text-on-surface-variant">
        الرسوم أو المبالغ الخاصة بالخدمات الإلكترونية محددة وفق قرار هيئة الرأي لعامي 2016 و2024،
        <strong class="key">ولا تترتب أي رسوم أو مبالغ إضافية عن استخدام التطبيق.</strong>
    </p>
</aside>

<style>
    .notice {
        border-radius: 20px;
        border: 1px solid color-mix(in srgb, var(--color-secondary) 22%, var(--color-outline-variant));
        background: var(--color-surface-container);
    }
    /* Gold edge on the reading side; grows from the top once the notice is seen. */
    .edge {
        position: absolute;
        inset-block: 18px;
        inset-inline-start: 0;
        width: 3px;
        border-radius: 0 3px 3px 0;
        background: var(--color-secondary);
        transform: scaleY(0);
        transform-origin: top;
        transition: transform 700ms var(--ease-decelerate);
    }
    :global([dir="rtl"]) .edge {
        border-radius: 3px 0 0 3px;
    }
    .seal {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--color-secondary-container);
        color: color-mix(in srgb, var(--color-secondary) 75%, black);
        transition: transform 500ms var(--ease-spring);
        transform: scale(0.85);
    }
    /* The marker: a soft gold wash drawn under the key sentence, line by line. */
    .key {
        color: var(--color-on-surface);
        font-weight: 700;
        background-image: linear-gradient(
            color-mix(in srgb, var(--color-secondary-container) 85%, transparent),
            color-mix(in srgb, var(--color-secondary-container) 85%, transparent)
        );
        background-repeat: no-repeat;
        background-position: right 85%;
        background-size: 0% 70%;
        border-radius: 4px;
        padding: 0 2px;
        box-decoration-break: clone;
        -webkit-box-decoration-break: clone;
        transition: background-size 900ms var(--ease-decelerate) 450ms;
    }
    .is-seen .edge {
        transform: scaleY(1);
    }
    .is-seen .seal {
        transform: none;
    }
    .is-seen .key {
        background-size: 100% 70%;
    }
    @media (prefers-reduced-motion: reduce) {
        .edge,
        .seal,
        .key {
            transition: none;
        }
    }
</style>
