<script lang="ts">
    import { onMount } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { useScrollY } from "@/hooks";
    import { appLanguage, setLanguage, type AppLanguage } from "@/store/language-state";
    import { go } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import IdentityHeader from "./components/identity-header.svelte";
    import SettingsRow from "./components/settings-row.svelte";
    import LanguageSwitch from "./components/language-switch.svelte";
    import { collapseProgress, displayName } from "./helpers/identity";
    import { getProfile } from "./service";
    import type { UserProfile } from "@/types/profile";

    /*
     * Account. An immersive identity header (portrait, name, phone over a light sky and
     * flowing waves) that eases away on scroll while a compact bar takes over; below it,
     * one settings card.
     */
    const COLLAPSE_RANGE = 200;

    const query = createQuery<UserProfile>({ key: "profile", fetcher: getProfile });
    const profile = $derived(query.data ?? null);

    let selectedLang = $state<AppLanguage>($appLanguage);
    let barTop = $state(0);

    const scroll = useScrollY();
    const collapse = $derived(collapseProgress(scroll.y, COLLAPSE_RANGE));
    const compactVisible = $derived(scroll.y > COLLAPSE_RANGE - 40);

    function chooseLanguage(lang: AppLanguage) {
        haptic("light");
        setLanguage(lang);
    }

    // The shell header stays at the top; the compact bar parks right under it.
    function measureBarTop() {
        barTop = document.querySelector<HTMLElement>(".sticky.top-0")?.offsetHeight ?? 0;
    }

    onMount(() => {
        measureBarTop();
        window.scrollTo({ top: 0 });
    });

    // Re-measure when the bar appears (safe-area / font loading can change the header height).
    $effect(() => {
        if (compactVisible) measureBarTop();
    });
</script>

<div class="account-page" {@attach scroll.attach}>
    {#if query.isLoading}
        <Skeleton class="h-[202px] rounded-none" />
        <div class="px-4 pt-1"><Skeleton class="h-[330px]" /></div>
    {:else if profile}
        <!-- compact identity bar that takes over when the immersive header scrolls away -->
        <div class="compact" class:visible={compactVisible} style:top="{barTop}px" aria-hidden={!compactVisible}>
            <span class="mini-avatar" aria-hidden="true"><AppIcon name="user" size={18} weight="fill" /></span>
            <span class="mini-name">{displayName(profile.fullName)}</span>
            <span class="mini-num" dir="ltr">{profile.phone}</span>
        </div>

        <IdentityHeader {profile} {collapse} />

        <div class="sheet">
            <section class="group" aria-label="اللغة والمساعدة">
                <div class="card">
                    <SettingsRow icon="globe" title="اللغة" subtitle="لغة واجهة التطبيق">
                        {#snippet trailing()}
                            <LanguageSwitch bind:value={selectedLang} onchange={chooseLanguage} />
                        {/snippet}
                    </SettingsRow>
                    <SettingsRow
                        icon="question"
                        title="مركز المساعدة"
                        subtitle="إجابات سريعة"
                        onclick={() => go("/account/help")}
                    />
                    <SettingsRow
                        icon="lock"
                        title="سياسة الخصوصية"
                        subtitle="حماية بياناتك"
                        onclick={() => go("/account/privacy")}
                    />
                    <SettingsRow
                        icon="file-text"
                        title="الشروط والأحكام"
                        subtitle="شروط الاستخدام"
                        onclick={() => go("/account/terms")}
                    />
                    <SettingsRow
                        icon="info"
                        title="حول التطبيق"
                        subtitle="الإصدار 1.0.0"
                        onclick={() => go("/account/about")}
                    />
                </div>
            </section>
        </div>
    {/if}
</div>

<style>
    .account-page {
        min-height: 100%;
        background: var(--color-surface);
        overflow-x: clip;
    }

    .compact {
        position: fixed;
        z-index: 30;
        left: 50%;
        width: min(480px, 100%);
        translate: -50% 0;
        display: flex;
        align-items: center;
        gap: 10px;
        height: 56px;
        padding: 0 16px;
        background: color-mix(in srgb, color-mix(in srgb, var(--color-primary) 40%, black) 92%, transparent);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: var(--color-on-primary);
        transform: translateY(-110%);
        opacity: 0;
        visibility: hidden;
        transition:
            transform var(--duration-base) var(--ease-decelerate),
            opacity var(--duration-fast) linear,
            visibility 0s linear var(--duration-base);
        pointer-events: none;
    }

    .compact.visible {
        transform: none;
        opacity: 1;
        visibility: visible;
        transition-delay: 0s;
    }

    .mini-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: var(--radius-pill);
        color: var(--color-on-primary);
        background: linear-gradient(150deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, black));
        box-shadow: 0 0 0 2px var(--color-secondary);
    }

    .mini-name {
        flex: 1;
        font-size: 0.9rem;
        font-weight: 800;
    }

    .mini-num {
        font-size: 0.7rem;
        font-weight: 700;
        color: rgb(255 255 255 / 0.74);
        font-variant-numeric: tabular-nums;
    }

    .sheet {
        position: relative;
        z-index: 1;
        padding: 4px 16px 32px;
        display: flex;
        flex-direction: column;
        gap: 22px;
    }

    /* layered surface: a tinted sheet peeking under the white card */
    .card {
        position: relative;
        overflow: hidden;
        border-radius: var(--radius-card);
        background: var(--color-surface-container);
        border: 1px solid color-mix(in srgb, var(--color-primary) 14%, transparent);
        box-shadow:
            0 6px 0 -2px color-mix(in srgb, var(--color-primary-container) 55%, transparent),
            0 10px 24px -16px color-mix(in srgb, var(--color-primary) 45%, transparent);
    }

    .card :global(.row + .row) {
        border-top: 1px solid color-mix(in srgb, var(--color-primary-container) 55%, transparent);
    }

    @media (prefers-reduced-motion: reduce) {
        .compact {
            transition: none;
        }
    }
</style>
