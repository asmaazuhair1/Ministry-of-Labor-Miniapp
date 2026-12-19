<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import Button from "@/components/ui/button.svelte";
    import { isClosed, STATUS_DEFINITIONS } from "@/config/status.config";
    import { formatRelativeArabic } from "@/utils/format.util";
    import type { RequestMessage, RequestStatus } from "@/types/requests";

    /*
     * Where the request stands, said once and clearly. A white card washed in the
     * status colour at its reading corner; the status seal on the start side. While
     * the request is still moving, a soft ring breathes around the seal; a finished
     * one rests. The status name leads only when the message does not repeat it.
     */
    interface Props {
        status: RequestStatus;
        message: RequestMessage;
        /** What the citizen has to do now, when the message asks for something. */
        action?: { label: string; icon: string; onClick: () => void };
    }
    const { status, message, action }: Props = $props();

    const def = $derived(STATUS_DEFINITIONS[status]);
    const moving = $derived(!isClosed(status));
    const showLabel = $derived(message.title.trim() !== def.label);
</script>

<section
    class="note relative overflow-hidden p-4 ps-4"
    style="--tone: var(--color-{def.token}); --soft: var(--color-{def.token}-container)"
>
    <div class="relative flex items-start gap-3.5">
        <span class="seal {moving ? 'is-moving' : ''}" aria-hidden="true">
            <AppIcon name={def.icon} size={22} weight="fill" />
        </span>
        <div class="min-w-0 flex-1 pt-0.5">
            <p class="flex flex-wrap items-center gap-x-2 text-caption text-on-surface-muted">
                {#if showLabel}
                    <span class="tone font-bold">{def.label}</span>
                    <span class="h-1 w-1 rounded-full bg-outline" aria-hidden="true"></span>
                {/if}
                <time datetime={message.date}>{formatRelativeArabic(message.date)}</time>
            </p>
            <p class="mt-1 text-[15px] leading-[24px] font-bold {showLabel ? 'text-on-surface' : 'tone'}">
                {message.title}
            </p>
            <p class="mt-1 text-[13px] leading-[22px] text-on-surface-variant">{message.body}</p>
        </div>
    </div>
    {#if action}
        <Button block icon={action.icon} class="mt-4" onclick={action.onClick}>{action.label}</Button>
    {/if}
</section>

<style>
    .note {
        border-radius: 20px;
        border: 1px solid color-mix(in srgb, var(--tone) 22%, var(--color-outline-variant));
        background:
            radial-gradient(85% 120% at 100% 0%, color-mix(in srgb, var(--soft) 75%, transparent), transparent 70%),
            var(--color-surface-container);
        box-shadow: 0 6px 20px rgb(17 27 25 / 0.05);
    }
    .tone {
        color: var(--tone);
    }
    .seal {
        position: relative;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--color-surface-container);
        color: var(--tone);
        box-shadow:
            inset 0 0 0 1.5px color-mix(in srgb, var(--tone) 35%, transparent),
            0 0 0 4px var(--soft);
        animation: seal-in var(--duration-slow) var(--ease-spring) both;
    }
    /* Still moving: a ring breathes out of the seal, slowly. */
    .seal.is-moving::after {
        content: "";
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        border: 1.5px solid var(--tone);
        opacity: 0;
        animation: breathe 2.8s var(--ease-decelerate) 600ms infinite;
    }
    @keyframes seal-in {
        from {
            transform: scale(0.6);
            opacity: 0;
        }
        to {
            transform: none;
            opacity: 1;
        }
    }
    @keyframes breathe {
        0% {
            opacity: 0.45;
            transform: scale(1);
        }
        80%,
        100% {
            opacity: 0;
            transform: scale(1.45);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .seal,
        .seal.is-moving::after {
            animation: none;
        }
    }
</style>
