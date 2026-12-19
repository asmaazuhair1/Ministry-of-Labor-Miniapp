import type { SubmittedField } from "@/types/form-fields";

export type RequestStatus =
    "audit" | "payment" | "data-review" | "completed" | "rejected" | "cancelled" | "action-required";

export type StageState = "done" | "current" | "upcoming";

export interface RequestStage {
    key: string;
    title: string;
    state: StageState;
    date?: string;
}

export interface RequestMessage {
    id: string;
    title: string;
    body: string;
    date: string;
}

export interface RequestDocument {
    name: string;
    fileName: string;
    /** Where it opens, when available. */
    url?: string;
    isImage?: boolean;
}

export interface PaymentInfo {
    amount: number;
    currency: string;
    paid: boolean;
    label: string;
}

export interface RequestFormValue {
    label: string;
    value: string;
}

export interface RequestSummary {
    id: string;
    reference: string;
    serviceId: string;
    serviceTitle: string;
    serviceIcon: string;
    /** Optional emblem image (public path); falls back to `serviceIcon` when absent. */
    serviceLogo?: string;
    categoryId: string;
    status: RequestStatus;
    submittedAt: string;
    stages: RequestStage[];
}

export interface RequestDetail extends RequestSummary {
    formData: RequestFormValue[];
    /** Typed answers of a schema-driven form; shown instead of formData when present. */
    fields?: SubmittedField[];
    documents: RequestDocument[];
    /** Name of the submitted photo the ministry asked to replace, when there is one. */
    photoNeeded?: string;
    payment: PaymentInfo | null;
    messages: RequestMessage[];
}
