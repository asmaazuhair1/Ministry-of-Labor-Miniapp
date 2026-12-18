import type { LawDocument } from "@/types/content";

/* Small readers for a law record, shared by the laws list, the Home teaser and the details page. */

const NUMBER_RE = /رقم\s*(\d+)\s*لسنة\s*(\d+)/;
const YEAR_RE = /لسنة\s*(\d+)/;

/** "قانون" or "تعليمات". */
export function lawKindLabel(kind: LawDocument["kind"]): string {
    return kind === "law" ? "قانون" : "تعليمات";
}

/** Seal glyph: a gavel for laws, a shield for instructions. */
export function lawIcon(kind: LawDocument["kind"]): string {
    return kind === "law" ? "gavel" : "shield-check";
}

/** The document's number, e.g. "37 لسنة 2015": the explicit field first, else read from the title, else "—". */
export function lawNumberLabel(law: Pick<LawDocument, "title" | "lawNumber">): string {
    if (law.lawNumber?.trim()) return law.lawNumber.trim();
    const match = law.title.match(NUMBER_RE);
    return match ? `${match[1]} لسنة ${match[2]}` : "—";
}

/** The year the document was issued, read from "لسنة …" in its number or title. */
export function lawYear(law: Pick<LawDocument, "title" | "lawNumber">): string | undefined {
    return (law.lawNumber ?? law.title).match(YEAR_RE)?.[1];
}
