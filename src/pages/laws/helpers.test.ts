import { describe, expect, it } from "vitest";
import { getLawById, getLaws } from "./service";
import { lawIcon, lawKindLabel, lawNumberLabel, lawYear } from "./helpers";

describe("law helpers", () => {
    it("labels and marks each kind", () => {
        expect(lawKindLabel("law")).toBe("قانون");
        expect(lawKindLabel("instruction")).toBe("تعليمات");
        expect(lawIcon("law")).toBe("gavel");
        expect(lawIcon("instruction")).toBe("shield-check");
    });

    it("prefers the explicit number, then the title, then a dash", () => {
        expect(lawNumberLabel({ title: "قانون رقم 1 لسنة 2000", lawNumber: "5 لسنة 2010" })).toBe("5 لسنة 2010");
        expect(lawNumberLabel({ title: "قانون رقم 1 لسنة 2000" })).toBe("1 لسنة 2000");
        expect(lawNumberLabel({ title: "تعليمات بلا رقم" })).toBe("—");
    });

    it("reads the year when there is one", () => {
        expect(lawYear({ title: "قانون رقم 1 لسنة 2000" })).toBe("2000");
        expect(lawYear({ title: "تعليمات بلا رقم" })).toBeUndefined();
    });
});

describe("laws service", () => {
    it("lists the documents in a success envelope", async () => {
        const res = await getLaws();
        expect(res.success).toBe(true);
        expect(res.data.length).toBeGreaterThan(0);
    });

    it("finds a document by id, or returns null", async () => {
        const { data: all } = await getLaws();
        const found = await getLawById(all[0].id);
        expect(found.data?.id).toBe(all[0].id);
        const missing = await getLawById("missing-id");
        expect(missing.data).toBeNull();
    });
});
