import type { FieldConfig, FieldType, FieldValue } from "@/types/form-fields";

/** The config shape that carries a type, e.g. FieldOf<"number"> (some shapes serve several types). */
export type FieldOf<T extends FieldType> = FieldConfig extends infer C
    ? C extends { type: infer U }
        ? T extends U
            ? C
            : never
        : never
    : never;

/** Props every input component receives. */
export interface InputProps<T extends FieldType, V extends FieldValue = FieldValue> {
    field: FieldOf<T>;
    value: V;
    /** DOM id; the field's label points at it. */
    id: string;
    invalid: boolean;
    onChange: (value: V) => void;
    /** Called when the citizen leaves the field (shows its error). */
    onBlur: () => void;
}

/** Text-like fields carry their label on the line and float it up. */
export const FLOATING_TYPES: FieldType[] = ["text", "textarea", "number", "email", "phone"];
