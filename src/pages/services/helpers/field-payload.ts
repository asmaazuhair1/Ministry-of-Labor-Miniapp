import { convertArabicToEnglishNumbers } from "@/utils/arabic-to-english-numbers";
import { encodeMultipart, type MultipartValue } from "@/utils/multipart-encoder";
import { isEmptyValue } from "../validators/field-rules";
import type {
    CascadeOption,
    FieldConfig,
    FieldValue,
    FieldValues,
    MapValue,
    SubmittedField,
    SubmittedValue,
} from "@/types/form-fields";

/** Empty starting value for a field. */
export function initialFieldValue(field: FieldConfig): FieldValue {
    switch (field.type) {
        case "multiselect":
        case "product":
        case "cascade":
            return [];
        case "checkbox":
            return false;
        case "map":
        case "file":
        case "photo":
        case "document":
            return null;
        case "repeater":
            return [initialFieldValues(field.fields)];
        default:
            return "";
    }
}

export function initialFieldValues(fields: FieldConfig[]): FieldValues {
    return Object.fromEntries(fields.map((f) => [f.name, initialFieldValue(f)]));
}

/** Whether a field counts as answered (drives the form's progress). */
export function isAnswered(field: FieldConfig, value: FieldValue | undefined): boolean {
    if (field.type === "repeater") {
        const rows = (value as FieldValues[]) ?? [];
        return (
            rows.length > 0 && rows.every((row) => field.fields.every((f) => !f.required || isAnswered(f, row[f.name])))
        );
    }
    if (field.type === "cascade") return Array.isArray(value) && value.filter(Boolean).length === field.levels.length;
    return !isEmptyValue(value);
}

/** One field's value as it goes over the wire (numbers normalised, files kept as files). */
function toWire(field: FieldConfig, value: FieldValue): MultipartValue {
    if (isEmptyValue(value) && field.type !== "checkbox") return null;
    switch (field.type) {
        case "number":
            return Number(convertArabicToEnglishNumbers(String(value)));
        case "phone":
            return convertArabicToEnglishNumbers(String(value)).replace(/\s/g, "");
        case "checkbox":
            return value === true;
        case "map": {
            const { lat, lng } = value as MapValue;
            return { lat, lng };
        }
        case "repeater":
            return (value as FieldValues[]).map((row) => buildFieldPayload(field.fields, row));
        case "document":
            return null;
        default:
            return value as MultipartValue;
    }
}

/** The form's payload: plain values plus File objects in place, ready to encode. */
export function buildFieldPayload(fields: FieldConfig[], values: FieldValues): Record<string, MultipartValue> {
    const out: Record<string, MultipartValue> = {};
    for (const field of fields) {
        const wire = toWire(field, values[field.name] ?? initialFieldValue(field));
        if (wire !== null && wire !== undefined) out[field.name] = wire;
    }
    return out;
}

/** multipart/form-data for the form; files are appended under their bracket path. */
export function encodeFieldForm(fields: FieldConfig[], values: FieldValues): FormData {
    return encodeMultipart(buildFieldPayload(fields, values));
}

// ---- Read-back --------------------------------------------------------------

function cascadeLabels(options: CascadeOption[], path: string[]): string[] {
    const labels: string[] = [];
    let level: CascadeOption[] | undefined = options;
    for (const v of path) {
        const hit: CascadeOption | undefined = level?.find((o) => o.value === v);
        if (!hit) break;
        labels.push(hit.label);
        level = hit.children;
    }
    return labels;
}

/** Turns filled-in values into the read-only shape shown on the request page. */
export function toSubmittedFields(fields: FieldConfig[], values: FieldValues): SubmittedField[] {
    return fields.map((field) => {
        const raw = values[field.name];
        let value: SubmittedValue = null;
        switch (field.type) {
            case "select":
            case "searchable-select":
                value = isEmptyValue(raw) ? null : [field.options.find((o) => o.value === raw)?.label ?? String(raw)];
                break;
            case "multiselect":
            case "product":
                value = ((raw as string[]) ?? []).map((v) => field.options.find((o) => o.value === v)?.label ?? v);
                break;
            case "cascade":
                value = cascadeLabels(field.options, (raw as string[]) ?? []);
                break;
            case "document":
                value = field.document;
                break;
            case "file":
            case "photo":
                value =
                    raw instanceof File
                        ? { name: raw.name, sizeBytes: raw.size, isImage: raw.type.startsWith("image/") }
                        : null;
                break;
            case "repeater":
                value = ((raw as FieldValues[]) ?? []).map((row) => toSubmittedFields(field.fields, row));
                break;
            default:
                value = isEmptyValue(raw) && field.type !== "checkbox" ? null : (raw as SubmittedValue);
        }
        return { name: field.name, label: field.label, type: field.type, value };
    });
}
