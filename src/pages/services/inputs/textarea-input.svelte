<script lang="ts">
    import type { InputProps } from "./types";

    const { field, value, id, invalid, onChange, onBlur }: InputProps<"textarea", string> = $props();

    // Grows with its text.
    function grow(node: HTMLTextAreaElement) {
        const fit = () => {
            node.style.height = "auto";
            node.style.height = `${node.scrollHeight}px`;
        };
        fit();
        node.addEventListener("input", fit);
        return { destroy: () => node.removeEventListener("input", fit) };
    }
</script>

<textarea
    {id}
    rows="3"
    use:grow
    placeholder={field.placeholder ?? `أدخل ${field.label}`}
    {value}
    aria-invalid={invalid}
    oninput={(e) => onChange(e.currentTarget.value)}
    onblur={onBlur}
    class="block min-h-[92px] w-full resize-none bg-transparent pt-[30px] pb-2 text-[16px] leading-[26px] font-bold text-on-surface outline-none placeholder:font-normal placeholder:text-on-surface-muted placeholder:opacity-0 focus:placeholder:opacity-100"
></textarea>
