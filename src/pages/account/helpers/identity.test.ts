import { describe, it, expect } from "vitest";
import { displayName, collapseProgress } from "./identity";

describe("names", () => {
    it("builds the short display name", () => {
        expect(displayName("اسماء زهير علي الحسيني")).toBe("اسماء زهير");
    });
});

describe("collapseProgress", () => {
    it("goes from 0 to 1 over the range and clamps", () => {
        expect(collapseProgress(-20, 200)).toBe(0);
        expect(collapseProgress(100, 200)).toBe(0.5);
        expect(collapseProgress(900, 200)).toBe(1);
        expect(collapseProgress(10, 0)).toBe(1);
    });
});
