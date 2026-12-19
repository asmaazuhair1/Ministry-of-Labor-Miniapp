import { demoRequest } from "@/services/demo-transport";
import { REQUEST_DETAILS, REQUEST_SUMMARIES } from "@/config/demo/requests.demo";
import { isClosed } from "@/config/status.config";
import type { RequestDetail, RequestSummary } from "@/types/requests";

/* Requests data layer (DEMO-backed via demoRequest). */

export function getRequests() {
    return demoRequest<RequestSummary[]>(REQUEST_SUMMARIES);
}

export function getRequestById(requestId: string) {
    return demoRequest<RequestDetail | null>(REQUEST_DETAILS.find((r) => r.id === requestId) ?? null);
}

/**
 * Cancel a request that has not been paid. DEMO: changes the in-memory data, so it
 * lasts until the app reloads. The path keeps what was done and ends at the cancelling.
 */
export function cancelRequest(requestId: string) {
    const current = REQUEST_DETAILS.find((r) => r.id === requestId);
    if (!current || isClosed(current.status) || current.payment?.paid) {
        return Promise.reject(new Error("لا يمكن إلغاء هذا الطلب."));
    }

    const date = new Date().toISOString();
    const cancelled: RequestDetail = {
        ...current,
        status: "cancelled",
        stages: [
            { key: "submitted", title: "تقديم الطلب", state: "done", date: current.submittedAt },
            ...current.stages.filter((s) => s.state === "done"),
            { key: "cancelled", title: "إلغاء الطلب", state: "done", date },
        ],
        messages: [
            ...current.messages,
            {
                id: "cancelled",
                title: "تم إلغاء الطلب",
                body: "ألغيت هذا الطلب ولن تتم معالجته. يمكنك تقديم طلب جديد متى احتجت الخدمة.",
                date,
            },
        ],
    };
    store(cancelled);
    return demoRequest<RequestDetail>(cancelled, 700);
}

/**
 * Send a new photo in place of the one the ministry could not use. DEMO: the photo
 * stays on this device and the change lasts until the app reloads.
 */
export function replacePhoto(requestId: string, file: File) {
    const current = REQUEST_DETAILS.find((r) => r.id === requestId);
    if (!current?.photoNeeded || isClosed(current.status)) {
        return Promise.reject(new Error("لا يحتاج هذا الطلب إلى صورة جديدة."));
    }

    const name = current.photoNeeded;
    const updated: RequestDetail = {
        ...current,
        status: "data-review",
        photoNeeded: undefined,
        documents: current.documents.map((d) =>
            d.name === name ? { name, fileName: file.name, url: URL.createObjectURL(file), isImage: true } : d,
        ),
        messages: [
            ...current.messages,
            {
                id: "photo-replaced",
                title: "تم استلام الصورة",
                body: "سيراجع الموظف المختص صورتك الجديدة لإكمال تدقيق طلبك.",
                date: new Date().toISOString(),
            },
        ],
    };
    store(updated);
    return demoRequest<RequestDetail>(updated, 700);
}

/** Keep a changed request in the demo data, for its details and for the lists. */
function store(request: RequestDetail) {
    const replace = <T extends RequestSummary>(list: T[], change: (item: T) => T) => {
        const index = list.findIndex((r) => r.id === request.id);
        if (index >= 0) list[index] = change(list[index]);
    };
    replace(REQUEST_DETAILS, () => request);
    replace(REQUEST_SUMMARIES, (r) => ({ ...r, status: request.status, stages: request.stages }));
}
