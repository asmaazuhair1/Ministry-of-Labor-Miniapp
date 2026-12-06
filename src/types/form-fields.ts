/*
 * Schema for service forms: every field a service can ask for, its value while
 * the citizen fills it in, and how it reads back once submitted.
 */

export type FieldType =
    | "text"
    | "textarea"
    | "number"
    | "email"
    | "phone"
    | "date"
    | "select"
    | "multiselect"
    | "searchable-select"
    | "cascade"
    | "product"
    | "checkbox"
    | "map"
    | "document"
    | "file"
    | "photo"
    | "repeater";

export type FileKind = "pdf" | "png" | "jpg" | "word" | "excel";

export interface FieldOption {
    value: string;
    label: string;
}

/** One branch of a cascade; its children are the next level's choices. */
export interface CascadeOption extends FieldOption {
    children?: CascadeOption[];
}

export interface ProductOption extends FieldOption {
    /** Price in IQD, when the item carries one. */
    price?: number;
}

interface FieldBase {
    /** Key of the value in the submitted payload. */
    name: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    hint?: string;
    /** Extra named rules from the validator registry, run after the type's own. */
    rules?: string[];
}

export type FieldConfig =
    | (FieldBase & { type: "text" | "textarea" | "email" | "phone" | "date"; minLength?: number; maxLength?: number })
    | (FieldBase & { type: "number"; min?: number; max?: number })
    | (FieldBase & { type: "select" | "searchable-select"; options: FieldOption[] })
    | (FieldBase & { type: "multiselect"; options: FieldOption[]; maxSelections?: number })
    | (FieldBase & { type: "product"; options: ProductOption[]; maxSelections?: number })
    | (FieldBase & { type: "cascade"; levels: { label: string; placeholder?: string }[]; options: CascadeOption[] })
    | (FieldBase & { type: "checkbox" | "map" })
    | (FieldBase & { type: "document"; document: { url: string; fileName: string } })
    | (FieldBase & { type: "file"; accept: FileKind[]; maxSizeMB?: number })
    | (FieldBase & { type: "photo"; maxSizeMB?: number })
    | (FieldBase & { type: "repeater"; fields: FieldConfig[]; maxRows?: number });

export interface MapValue {
    lat: number;
    lng: number;
    label?: string;
}

export type RepeaterRow = { [name: string]: FieldValue };

/**
 * Value of one field while it is being filled in:
 * text-like → string · selects → string[] (cascade: one per level) · checkbox → boolean ·
 * map → MapValue · file/photo → File · repeater → rows of values.
 */
export type FieldValue = string | string[] | boolean | MapValue | File | null | RepeaterRow[];

export type FieldValues = Record<string, FieldValue>;

// ---- Submitted (read-only) -------------------------------------------------

export interface SubmittedFile {
    name: string;
    /** Where it can be opened; absent in demo data. */
    url?: string;
    isImage?: boolean;
    sizeBytes?: number;
}

export type SubmittedValue =
    | string
    | string[]
    | boolean
    | MapValue
    | SubmittedFile
    | { url: string; fileName: string }
    | SubmittedField[][]
    | null;

/** A field as the citizen submitted it: already resolved to readable labels. */
export interface SubmittedField {
    name: string;
    label: string;
    type: FieldType;
    value: SubmittedValue;
}
