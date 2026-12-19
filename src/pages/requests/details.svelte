<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import Button from "@/components/ui/button.svelte";
    import CountUp from "@/components/ui/count-up.svelte";
    import PaymentDue from "@/components/requests/payment-due.svelte";
    import PhotoUploadSheet from "@/components/requests/photo-upload-sheet.svelte";
    import ReceiptCard from "@/components/requests/receipt-card.svelte";
    import RequestAssist from "@/components/requests/request-assist.svelte";
    import StatusNote from "@/components/requests/status-note.svelte";
    import SubmittedSheet from "@/components/requests/submitted-sheet.svelte";
    import JourneyHeader from "@/components/requests/journey-header.svelte";
    import Sheet from "@/components/ui/sheet.svelte";
    import { isClosed, STATUS_DEFINITIONS, STATUS_TOKEN_BG, STATUS_TOKEN_TEXT } from "@/config/status.config";
    import { pop, reducedMotion, rise, stagger } from "@/utils/motion";
    import { go, goReplace } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { cancelRequest, getRequestById, replacePhoto } from "./service";
    import type { RequestDetail, RequestDocument } from "@/types/requests";

    interface Props {
        params?: { requestId?: string };
    }
    const { params }: Props = $props();

    const query = createQuery<RequestDetail | null>({
        key: "request-details",
        fetcher: () => getRequestById(params?.requestId ?? ""),
    });
    /** The request as it stands after the citizen changed it here. */
    let updated = $state<RequestDetail | null>(null);
    const request = $derived(updated ?? query.data ?? null);
    const def = $derived(request ? STATUS_DEFINITIONS[request.status] : null);
    const latestMessage = $derived(request?.messages[request.messages.length - 1]);
    const isOpen = $derived(!!request && !isClosed(request.status));

    // Demo payment (no real money moves).
    let payOpen = $state(false);
    let paying = $state(false);
    let paidNow = $state(false);
    const needsPayment = $derived(isOpen && !!request?.payment && !request.payment.paid && !paidNow);
    const hasReceipt = $derived(!!request?.payment && (request.payment.paid || paidNow));

    async function confirmPayment() {
        paying = true;
        await new Promise((r) => setTimeout(r, 700));
        paying = false;
        payOpen = false;
        paidNow = true;
        haptic("success");
    }

    // The submitted data can be changed in the first stage only (initial audit).
    const canEdit = $derived(isOpen && request?.stages[0]?.state === "current");

    // Cancelling is possible until the fees are paid, and always asks first.
    const canCancel = $derived(isOpen && !hasReceipt);
    let cancelOpen = $state(false);
    let cancelling = $state(false);
    let cancelError = $state("");

    async function confirmCancel() {
        if (!request || cancelling) return;
        cancelling = true;
        cancelError = "";
        try {
            updated = (await cancelRequest(request.id)).data;
            cancelOpen = false;
            haptic("success");
            window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
        } catch {
            cancelError = "تعذّر إلغاء الطلب. حاول مرة أخرى.";
        } finally {
            cancelling = false;
        }
    }

    // A photo the ministry asked to replace.
    let photoOpen = $state(false);
    async function sendPhoto(file: File) {
        if (!request) return;
        updated = (await replacePhoto(request.id, file)).data;
        photoOpen = false;
        haptic("success");
        window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    }

    // Sheets: attachment preview, receipt, help.
    let previewDoc = $state<RequestDocument | null>(null);
    let receiptOpen = $state(false);
    let helpOpen = $state(false);
</script>

{#if query.isLoading}
    <div class="px-gutter pt-5 flex flex-col gap-4">
        <Skeleton class="h-[264px] rounded-card" />
        <Skeleton class="h-[52px] rounded-card" />
        <Skeleton class="h-[72px] rounded-card" />
        <Skeleton class="h-[260px] rounded-card" />
    </div>
{:else if !request || !def}
    <EmptyState
        icon="files"
        title="الطلب غير موجود"
        description="تعذّر العثور على هذه المعاملة."
        actionLabel="العودة إلى طلباتي"
        onAction={() => goReplace("/requests")}
    />
{:else}
    <div class="px-gutter pt-5 pb-8 flex flex-col gap-4">
        <JourneyHeader {request} />

        <!-- Where the request stands now -->
        {#if paidNow}
            <div in:pop>
                <StatusNote
                    status="completed"
                    message={{
                        id: "paid-now",
                        title: "تم الدفع بنجاح",
                        body: "ستنتقل معاملتك للمرحلة التالية قريباً.",
                        date: new Date().toISOString(),
                    }}
                />
            </div>
        {:else if latestMessage}
            <div in:rise={{ delay: stagger(1) }}>
                <StatusNote
                    status={request.status}
                    message={latestMessage}
                    action={request.photoNeeded
                        ? { label: "رفع الصورة", icon: "camera", onClick: () => (photoOpen = true) }
                        : undefined}
                />
            </div>
        {/if}

        <!-- Payment due (one primary action) -->
        {#if needsPayment && request.payment}
            <div in:rise={{ delay: stagger(2) }}>
                <PaymentDue
                    amount={request.payment.amount}
                    label={request.payment.label}
                    onPay={() => (payOpen = true)}
                />
            </div>
        {/if}

        <!-- Receipt -->
        {#if hasReceipt}
            <ReceiptCard onOpen={() => (receiptOpen = true)} />
        {/if}

        <!-- Submitted data -->
        {#if request.formData.length || request.fields?.length || request.documents.length}
            <section in:rise={{ delay: stagger(3) }}>
                <h2 class="mb-3 mt-2 text-headline text-on-surface">البيانات المقدمة</h2>
                <SubmittedSheet
                    formData={request.formData}
                    fields={request.fields}
                    documents={request.documents}
                    onPreview={(doc) => (previewDoc = doc)}
                />
            </section>
        {/if}

        <!-- Edit, help and cancel -->
        <div class="mt-2" in:rise={{ delay: stagger(4) }}>
            <RequestAssist
                {canEdit}
                onEdit={() => go(`/services/${request.serviceId}`)}
                onHelp={() => (helpOpen = true)}
                {canCancel}
                onCancel={() => ((cancelError = ""), (cancelOpen = true))}
            />
        </div>
    </div>

    {#if request.payment}
        <Sheet open={payOpen} title="تأكيد الدفع" onClose={() => (payOpen = false)}>
            <div class="flex items-center justify-between rounded-field bg-surface-container-high px-4 py-3.5">
                <span class="text-body text-on-surface-variant">{request.payment.label}</span>
                <span class="text-headline text-on-surface tabular-nums"
                    >{request.payment.amount.toLocaleString("en-US")} د.ع</span
                >
            </div>
            <p class="mt-3 text-caption text-on-surface-muted">نسخة تجريبية — لن يتم خصم أي مبلغ حقيقي.</p>
            <div class="mt-5 flex flex-col gap-2">
                <Button size="lg" block loading={paying} onclick={confirmPayment}>تأكيد الدفع</Button>
                <Button variant="ghost" block onclick={() => (payOpen = false)}>إلغاء</Button>
            </div>
        </Sheet>

        <Sheet open={receiptOpen} title="وصل الدفع" onClose={() => (receiptOpen = false)}>
            <dl class="rounded-field bg-surface-container-high divide-y divide-outline-variant">
                <div class="flex justify-between gap-4 px-4 py-3">
                    <dt class="text-caption text-on-surface-muted">الرقم المرجعي</dt>
                    <dd class="text-label text-on-surface" dir="ltr">{request.reference}</dd>
                </div>
                <div class="flex justify-between gap-4 px-4 py-3">
                    <dt class="text-caption text-on-surface-muted">{request.payment.label}</dt>
                    <dd class="text-label text-on-surface tabular-nums">
                        {request.payment.amount.toLocaleString("en-US")} د.ع
                    </dd>
                </div>
            </dl>
            <p class="mt-3 text-caption text-on-surface-muted">نسخة تجريبية — تحميل الوصل غير متاح في العرض.</p>
            <Button variant="ghost" block class="mt-4" onclick={() => (receiptOpen = false)}>إغلاق</Button>
        </Sheet>
    {/if}

    <Sheet open={!!previewDoc} title={previewDoc?.name ?? ""} onClose={() => (previewDoc = null)}>
        <div
            class="grid h-56 place-items-center overflow-hidden rounded-field border border-dashed border-outline-variant bg-surface-container-high text-on-surface-muted"
        >
            {#if previewDoc?.isImage && previewDoc.url}
                <img src={previewDoc.url} alt={previewDoc.name} class="max-h-full rounded-field object-contain" />
            {:else}
                <span class="flex flex-col items-center gap-2">
                    <AppIcon name="file-text" size={32} />
                    <span class="text-caption" dir="ltr">{previewDoc?.fileName}</span>
                </span>
            {/if}
        </div>
        {#if previewDoc?.url}
            <a
                href={previewDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 inline-flex min-h-11 items-center gap-1.5 text-label text-primary"
            >
                <AppIcon name="eye" size={16} /> فتح الملف
            </a>
        {:else}
            <p class="mt-3 text-caption text-on-surface-muted">نسخة تجريبية — معاينة الملف غير متاحة في العرض.</p>
        {/if}
        <Button variant="ghost" block class="mt-4" onclick={() => (previewDoc = null)}>إغلاق</Button>
    </Sheet>

    <PhotoUploadSheet open={photoOpen} onClose={() => (photoOpen = false)} onSend={sendPhoto} />

    <Sheet open={cancelOpen} title="إلغاء الطلب؟" onClose={() => !cancelling && (cancelOpen = false)}>
        <p class="text-body text-on-surface-variant">
            سيُلغى طلب <span class="font-bold text-on-surface">«{request.serviceTitle}»</span> ذو الرقم
            <span class="font-bold whitespace-nowrap text-on-surface" dir="ltr">{request.reference}</span>، ولن تتم
            معالجته.
        </p>
        {#if cancelError}
            <p class="mt-3 text-caption font-bold text-danger" role="alert">{cancelError}</p>
        {/if}
        <div class="mt-5 flex flex-col gap-2">
            <Button variant="danger" size="lg" block loading={cancelling} onclick={confirmCancel}
                >نعم، ألغِ الطلب</Button
            >
            <Button variant="ghost" block disabled={cancelling} onclick={() => (cancelOpen = false)}>الرجوع</Button>
        </div>
    </Sheet>

    <Sheet open={helpOpen} title="تواجه مشكلة؟" onClose={() => (helpOpen = false)}>
        <p class="text-body text-on-surface-variant">
            فريق الدعم في وزارة العمل والشؤون الاجتماعية جاهز لمساعدتك في أي استفسار يخص هذا الطلب. احتفظ بالرقم المرجعي <span
                class="font-bold"
                dir="ltr">{request.reference}</span
            > عند التواصل.
        </p>
        <p class="mt-3 text-caption text-on-surface-muted">نسخة تجريبية — قنوات التواصل ستُضاف لاحقاً.</p>
        <Button variant="ghost" block class="mt-4" onclick={() => (helpOpen = false)}>إغلاق</Button>
    </Sheet>
{/if}
