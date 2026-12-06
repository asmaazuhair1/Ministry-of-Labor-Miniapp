import { convertArabicToEnglishNumbers } from "@/utils/arabic-to-english-numbers";
import { formatArabicNumber } from "@/utils/format.util";
import { PHOTO_KINDS, validateFile } from "@/utils/file-validation";
import type { FieldConfig, FieldType, FieldValue, FieldValues, MapValue } from "@/types/form-fields";

/*
 * Validator registry for schema-driven service forms. Each field runs `required`
 * (when set), then its type's default rules, then any extra rules it names.
 * Errors are keyed by path: "phone", or "members.0.name" inside a repeater.
 */

export type FieldRule = (value: FieldValue, field: FieldConfig) => string | null;

const digits = (v: FieldValue) => (typeof v === "string" ? convertArabicToEnglishNumbers(v).replace(/\s/g, "") : "");

export function isEmptyValue(value: FieldValue | undefined): boolean {
    if (value === null || value === undefined || value === false) return true;
    if (typeof value === "string") return !value.trim();
    if (Array.isArray(value)) return value.length === 0 || value.every((v) => v === "" || v === null);
    return false;
}

export const FIELD_RULES: Record<string, FieldRule> = {
    required: (value, field) =>
        isEmptyValue(value) ? (field.type === "checkbox" ? "يجب تأكيد هذا الخيار" : "هذا الحقل مطلوب") : null,

    email: (value) =>
        typeof value === "string" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
            ? "البريد الإلكتروني غير صحيح"
            : null,

    phone: (value) => (/^07\d{9}$/.test(digits(value)) ? null : "رقم الهاتف غير صحيح (مثال: 07XXXXXXXXX)"),

    number: (value, field) => {
        const n = Number(digits(value));
        if (!digits(value) || !Number.isFinite(n)) return "الرجاء إدخال رقم صحيح";
        if (field.type === "number") {
            if (field.min !== undefined && n < field.min)
                return `القيمة يجب ألا تقل عن ${formatArabicNumber(field.min)}`;
            if (field.max !== undefined && n > field.max)
                return `القيمة يجب ألا تزيد عن ${formatArabicNumber(field.max)}`;
        }
        return null;
    },

    length: (value, field) => {
        if (typeof value !== "string" || !("minLength" in field || "maxLength" in field)) return null;
        const len = value.trim().length;
        if ("minLength" in field && field.minLength !== undefined && len < field.minLength)
            return `يجب ألا يقل النص عن ${formatArabicNumber(field.minLength)} حرفاً`;
        if ("maxLength" in field && field.maxLength !== undefined && len > field.maxLength)
            return `يجب ألا يزيد النص عن ${formatArabicNumber(field.maxLength)} حرفاً`;
        return null;
    },

    maxSelections: (value, field) => {
        const max = "maxSelections" in field ? field.maxSelections : undefined;
        return max && Array.isArray(value) && value.length > max
            ? `يمكنك اختيار ${formatArabicNumber(max)} كحد أقصى`
            : null;
    },

    cascade: (value, field) =>
        field.type === "cascade" && Array.isArray(value) && value.filter(Boolean).length < field.levels.length
            ? `يرجى اختيار ${field.levels[value.filter(Boolean).length]?.label ?? "كل المستويات"}`
            : null,

    location: (value) => {
        const v = value as MapValue;
        return Number.isFinite(v?.lat) && Number.isFinite(v?.lng) ? null : "يرجى تحديد الموقع على الخريطة";
    },

    file: (value, field) => {
        if (!(value instanceof File)) return "يرجى إرفاق الملف";
        if (field.type === "photo") return validateFile(value, { accept: PHOTO_KINDS, maxSizeMB: field.maxSizeMB });
        if (field.type === "file") return validateFile(value, { accept: field.accept, maxSizeMB: field.maxSizeMB });
        return null;
    },
};

/** Rules every field of a type runs. */
const TYPE_RULES: Partial<Record<FieldType, string[]>> = {
    text: ["length"],
    textarea: ["length"],
    email: ["email"],
    phone: ["phone"],
    number: ["number"],
    multiselect: ["maxSelections"],
    product: ["maxSelections"],
    cascade: ["cascade"],
    map: ["location"],
    file: ["file"],
    photo: ["file"],
};

/** Validates one (non-repeater) value. Empty optional fields always pass. */
export function validateFieldValue(field: FieldConfig, value: FieldValue | undefined): string | null {
    if (isEmptyValue(value)) return field.required ? FIELD_RULES.required(value ?? null, field) : null;
    for (const name of [...(TYPE_RULES[field.type] ?? []), ...(field.rules ?? [])]) {
        const error = FIELD_RULES[name]?.(value as FieldValue, field);
        if (error) return error;
    }
    return null;
}

/** Validates a whole form (repeaters included). Returns path → message. */
export function validateFieldValues(fields: FieldConfig[], values: FieldValues, prefix = ""): Record<string, string> {
    const errors: Record<string, string> = {};
    for (const field of fields) {
        const key = prefix + field.name;
        const value = values[field.name];
        if (field.type === "document") continue;
        if (field.type === "repeater") {
            const rows = Array.isArray(value) ? (value as FieldValues[]) : [];
            if (field.required && rows.length === 0) errors[key] = "يرجى إضافة عنصر واحد على الأقل";
            rows.forEach((row, i) => Object.assign(errors, validateFieldValues(field.fields, row, `${key}.${i}.`)));
            continue;
        }
        const error = validateFieldValue(field, value);
        if (error) errors[key] = error;
    }
    return errors;
}
