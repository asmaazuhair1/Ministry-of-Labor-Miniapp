import type { FileKind } from "@/types/form-fields";

/** Default upload limit for service attachments. */
export const MAX_FILE_MB = 10;

export const FILE_KINDS: Record<FileKind, { label: string; extensions: string[]; mime: string[] }> = {
    pdf: { label: "PDF", extensions: ["pdf"], mime: ["application/pdf"] },
    png: { label: "PNG", extensions: ["png"], mime: ["image/png"] },
    jpg: { label: "JPG", extensions: ["jpg", "jpeg"], mime: ["image/jpeg"] },
    word: {
        label: "Word",
        extensions: ["doc", "docx"],
        mime: ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    },
    excel: {
        label: "Excel",
        extensions: ["xls", "xlsx"],
        mime: ["application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    },
};

/** Photos may only be JPG or PNG. */
export const PHOTO_KINDS: FileKind[] = ["jpg", "png"];

/** Value for an <input accept>, e.g. ".pdf,.png,application/pdf,image/png". */
export function acceptAttribute(kinds: FileKind[]): string {
    return kinds.flatMap((k) => [...FILE_KINDS[k].extensions.map((e) => `.${e}`), ...FILE_KINDS[k].mime]).join(",");
}

/** Human list of allowed types, e.g. "PDF، PNG، JPG". */
export function kindsLabel(kinds: FileKind[]): string {
    return kinds.map((k) => FILE_KINDS[k].label).join("، ");
}

const extensionOf = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

/** Checks a picked file's type and size. Returns an Arabic message, or null when it is fine. */
export function validateFile(
    file: Pick<File, "name" | "size" | "type">,
    { accept, maxSizeMB = MAX_FILE_MB }: { accept: FileKind[]; maxSizeMB?: number },
): string | null {
    const ext = extensionOf(file.name);
    const allowed = accept.some(
        (k) => FILE_KINDS[k].extensions.includes(ext) || (!!file.type && FILE_KINDS[k].mime.includes(file.type)),
    );
    if (!allowed) return `نوع الملف غير مسموح. الأنواع المسموحة: ${kindsLabel(accept)}`;
    if (file.size > maxSizeMB * 1024 * 1024) return `حجم الملف أكبر من ${maxSizeMB} ميغابايت`;
    return null;
}

export function formatFileSize(bytes: number): string {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
