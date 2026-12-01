/** Shared input styling for the service form (tokens only). */
export function fieldClass(invalid: boolean, extra = ""): string {
    return [
        "w-full h-14 rounded-frame border px-4 text-body text-on-surface placeholder:text-on-surface-muted outline-none",
        "transition-colors duration-[var(--duration-fast)]",
        invalid
            ? "bg-danger-container/30 border-danger"
            : "bg-surface-container-high border-transparent focus:bg-surface-container focus:border-primary",
        extra,
    ].join(" ");
}

/** Bare text control for a floating form field: the field itself draws the line. */
export function lineClass(extra = ""): string {
    return [
        "block w-full h-[58px] bg-transparent pt-[16px] text-[16px] leading-[30px] font-bold text-on-surface outline-none",
        "placeholder:font-normal placeholder:text-on-surface-muted placeholder:opacity-0 focus:placeholder:opacity-100",
        "placeholder:transition-opacity placeholder:duration-[var(--duration-base)]",
        extra,
    ].join(" ");
}
