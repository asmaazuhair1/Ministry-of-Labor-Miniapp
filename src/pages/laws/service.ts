import { demoRequest } from "@/services/demo-transport";
import { DEMO_LAWS } from "@/config/demo/content.demo";
import type { LawDocument } from "@/types/content";

/*
 * Laws & instructions data layer. Backed by DEMO data through `demoRequest`; swap
 * each call to `request()` from "@/services/client" when the backend is connected.
 */

export function getLaws() {
    return demoRequest<LawDocument[]>(DEMO_LAWS);
}

export function getLawById(lawId: string) {
    return demoRequest<LawDocument | null>(DEMO_LAWS.find((l) => l.id === lawId) ?? null);
}
