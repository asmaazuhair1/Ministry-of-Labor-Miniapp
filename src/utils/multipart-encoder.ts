/*
 * Turns a nested payload into multipart/form-data with bracket keys, the shape
 * most backends parse natively:
 *   { members: [{ name: "علي", id: File }] } → members[0][name]=علي, members[0][id]=<file>
 */

export type MultipartValue =
    string | number | boolean | null | undefined | Blob | MultipartValue[] | { [key: string]: MultipartValue };

/** Flattens a payload into [key, value] pairs; files stay as Blobs. */
export function flattenMultipart(data: Record<string, MultipartValue>): [string, string | Blob][] {
    const out: [string, string | Blob][] = [];
    const walk = (key: string, value: MultipartValue) => {
        if (value === null || value === undefined) return;
        if (value instanceof Blob) {
            out.push([key, value]);
        } else if (Array.isArray(value)) {
            value.forEach((item, i) => walk(`${key}[${i}]`, item));
        } else if (typeof value === "object") {
            for (const [k, v] of Object.entries(value)) walk(`${key}[${k}]`, v);
        } else {
            out.push([key, String(value)]);
        }
    };
    for (const [k, v] of Object.entries(data)) walk(k, v);
    return out;
}

export function encodeMultipart(data: Record<string, MultipartValue>): FormData {
    const form = new FormData();
    for (const [key, value] of flattenMultipart(data)) {
        if (value instanceof File) form.append(key, value, value.name);
        else form.append(key, value);
    }
    return form;
}
