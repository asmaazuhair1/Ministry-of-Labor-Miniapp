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
    const index = REQUEST_DETAILS.findIndex((r) => r.id === requestId);
    const current = REQUEST_DETAILS[index];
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
    REQUEST_DETAILS[index] = cancelled;
    const summary = REQUEST_SUMMARIES.findIndex((r) => r.id === requestId);
    REQUEST_SUMMARIES[summary] = {
        ...REQUEST_SUMMARIES[summary],
        status: cancelled.status,
        stages: cancelled.stages,
    };
    return demoRequest<RequestDetail>(cancelled, 700);
}
