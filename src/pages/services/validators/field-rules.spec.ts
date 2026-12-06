import { describe, expect, it } from "vitest";
import { validateFieldValue, validateFieldValues } from "./field-rules";
import type { FieldConfig } from "@/types/form-fields";

const file = (name: string, type: string, sizeMB = 0.1) =>
    new File([new Uint8Array(Math.round(sizeMB * 1024 * 1024))], name, { type });

describe("validateFieldValue", () => {
    it("requires a value only when the field is required", () => {
        const f: FieldConfig = { name: "n", label: "الاسم", type: "text", required: true };
        expect(validateFieldValue(f, "")).toBe("هذا الحقل مطلوب");
        expect(validateFieldValue({ ...f, required: false }, "")).toBeNull();
    });

    it("asks to tick a required checkbox", () => {
        const f: FieldConfig = { name: "c", label: "أتعهد", type: "checkbox", required: true };
        expect(validateFieldValue(f, false)).toBe("يجب تأكيد هذا الخيار");
        expect(validateFieldValue(f, true)).toBeNull();
    });

    it("checks email format", () => {
        const f: FieldConfig = { name: "e", label: "البريد", type: "email" };
        expect(validateFieldValue(f, "a@b.iq")).toBeNull();
        expect(validateFieldValue(f, "a@b")).not.toBeNull();
    });

    it("checks Iraqi mobile numbers, Arabic digits included", () => {
        const f: FieldConfig = { name: "p", label: "الهاتف", type: "phone" };
        expect(validateFieldValue(f, "07701234567")).toBeNull();
        expect(validateFieldValue(f, "٠٧٧٠١٢٣٤٥٦٧")).toBeNull();
        expect(validateFieldValue(f, "0770123")).not.toBeNull();
        expect(validateFieldValue(f, "17701234567")).not.toBeNull();
    });

    it("checks numbers and their range", () => {
        const f: FieldConfig = { name: "x", label: "العدد", type: "number", min: 1, max: 30 };
        expect(validateFieldValue(f, "٥")).toBeNull();
        expect(validateFieldValue(f, "40")).toContain("٣٠");
        expect(validateFieldValue(f, "0")).toContain("١");
    });

    it("caps multiple selections", () => {
        const f: FieldConfig = {
            name: "l",
            label: "اللغات",
            type: "multiselect",
            maxSelections: 2,
            options: ["a", "b", "c"].map((v) => ({ value: v, label: v })),
        };
        expect(validateFieldValue(f, ["a", "b"])).toBeNull();
        expect(validateFieldValue(f, ["a", "b", "c"])).toBe("يمكنك اختيار ٢ كحد أقصى");
    });

    it("needs every cascade level", () => {
        const f: FieldConfig = {
            name: "r",
            label: "السكن",
            type: "cascade",
            required: true,
            levels: [{ label: "المحافظة" }, { label: "القضاء" }],
            options: [],
        };
        expect(validateFieldValue(f, ["baghdad"])).toBe("يرجى اختيار القضاء");
        expect(validateFieldValue(f, ["baghdad", "الكرخ"])).toBeNull();
    });

    it("checks file type and size", () => {
        const f: FieldConfig = { name: "d", label: "مستند", type: "file", accept: ["pdf"], maxSizeMB: 1 };
        expect(validateFieldValue(f, file("a.pdf", "application/pdf"))).toBeNull();
        expect(validateFieldValue(f, file("a.exe", "application/octet-stream"))).toContain("نوع الملف غير مسموح");
        expect(validateFieldValue(f, file("big.pdf", "application/pdf", 2))).toBe("حجم الملف أكبر من 1 ميغابايت");
    });

    it("allows only JPG or PNG photos", () => {
        const f: FieldConfig = { name: "ph", label: "الصورة", type: "photo" };
        expect(validateFieldValue(f, file("me.png", "image/png"))).toBeNull();
        expect(validateFieldValue(f, file("me.pdf", "application/pdf"))).not.toBeNull();
    });
});

describe("validateFieldValues", () => {
    const fields: FieldConfig[] = [
        { name: "name", label: "الاسم", type: "text", required: true },
        {
            name: "members",
            label: "الأفراد",
            type: "repeater",
            fields: [
                { name: "name", label: "الاسم", type: "text", required: true },
                { name: "age", label: "العمر", type: "number", max: 120 },
            ],
        },
    ];

    it("keys repeater errors by row path", () => {
        const errors = validateFieldValues(fields, {
            name: "أسماء",
            members: [
                { name: "علي", age: "8" },
                { name: "", age: "500" },
            ],
        });
        expect(errors).toEqual({ "members.1.name": "هذا الحقل مطلوب", "members.1.age": expect.any(String) });
    });

    it("passes a complete form", () => {
        expect(validateFieldValues(fields, { name: "أسماء", members: [{ name: "علي", age: "" }] })).toEqual({});
    });
});
