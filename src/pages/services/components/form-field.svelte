<script lang="ts" module>
    import type { FieldValue } from "@/types/form-fields";

    /** Shared by a schema-driven form: which errors to show, and when a field was left. */
    export interface FieldFormContext {
        errorFor: (path: string) => string | undefined;
        touch: (path: string) => void;
    }
    export const FIELD_FORM = Symbol("field-form");
    export type FieldChange = (value: FieldValue) => void;
</script>

<script lang="ts">
    import { getContext, type Snippet } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import { formatArabicNumber } from "@/utils/format.util";
    import { rise } from "@/utils/motion";
    import type { FieldConfig } from "@/types/form-fields";
    import { isAnswered } from "../helpers/field-payload";
    import { FLOATING_TYPES } from "../inputs/types";
    import TextInput from "../inputs/text-input.svelte";
    import TextareaInput from "../inputs/textarea-input.svelte";
    import NumberInput from "../inputs/number-input.svelte";
    import EmailInput from "../inputs/email-input.svelte";
    import PhoneInput from "../inputs/phone-input.svelte";
    import DateInput from "../inputs/date-input.svelte";
    import SelectInput from "../inputs/select-input.svelte";
    import MultiselectInput from "../inputs/multiselect-input.svelte";
    import SearchableSelectInput from "../inputs/searchable-select-input.svelte";
    import CascadeInput from "../inputs/cascade-input.svelte";
    import ProductInput from "../inputs/product-input.svelte";
    import CheckboxInput from "../inputs/checkbox-input.svelte";
    import MapInput from "../inputs/map-input.svelte";
    import DocumentInput from "../inputs/document-input.svelte";
    import FileInput from "../inputs/file-input.svelte";
    import PhotoInput from "../inputs/photo-input.svelte";
    import RepeaterInput from "../inputs/repeater-input.svelte";

    /*
     * One stop on the form's living thread. Its knot is hollow while empty, gold while
     * in hand and a tick once answered, when its stretch of thread lights up too.
     * `floating` fields carry their label on the line itself; it lifts when the field
     * is focused or filled, and a gold stroke draws beneath.
     */
    interface Props {
        label?: string;
        /** id of the control the label belongs to. */
        forId?: string;
        done?: boolean;
        /** Whether the control shows a value (lifts a floating label). */
        filled?: boolean;
        error?: string;
        /** The control prints its own error text. */
        quietError?: boolean;
        floating?: boolean;
        required?: boolean;
        last?: boolean;
        /** Inside a repeater group: no knot or thread. */
        bare?: boolean;
        /** Schema-driven: the field this stop renders, with its value. */
        config?: FieldConfig;
        /** Where its value and error live, e.g. "members.0.name". */
        path?: string;
        value?: FieldValue;
        onChange?: FieldChange;
        children?: Snippet;
    }
    const props: Props = $props();
    const { last = false, bare = false, config, value, children } = $derived(props);

    // A schema field works out its own label, state and error; hand-built ones are told.
    const form = getContext<FieldFormContext | undefined>(FIELD_FORM);
    const path = $derived(props.path ?? config?.name ?? "");
    const label = $derived(config?.label ?? props.label ?? "");
    const forId = $derived(config ? `f-${path.replaceAll(".", "-")}` : props.forId);
    const done = $derived(config ? isAnswered(config, value) : (props.done ?? false));
    const filled = $derived(props.filled ?? done);
    const error = $derived(config ? form?.errorFor(path) : props.error);
    const quietError = $derived(props.quietError ?? false);
    const floating = $derived(config ? FLOATING_TYPES.includes(config.type) : (props.floating ?? false));
    const required = $derived(config ? !!config.required : (props.required ?? true));
    const hideLabel = $derived(config?.type === "checkbox");
    const note = $derived(
        config && (config.type === "multiselect" || config.type === "product") && config.maxSelections
            ? `(حد أقصى ${formatArabicNumber(config.maxSelections)})`
            : "",
    );
    const blur = () => form?.touch(path);
    const change: FieldChange = (v) => props.onChange?.(v);
</script>

<div
    class="field"
    class:is-floating={floating}
    class:is-filled={filled}
    class:is-done={done && !error}
    class:is-error={!!error}
    class:is-last={last}
    class:is-bare={bare}
    data-invalid={!!error}
>
    {#if !bare}
        <span class="knot" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
                <path class="tick" pathLength="1" d="M4.2 8.4 L6.9 11 L11.8 5.4" />
            </svg>
        </span>
    {/if}

    <label for={forId} class="label" class:sr-only={hideLabel}>
        {label}{#if required}<span class="star" aria-hidden="true">*</span>{/if}
        {#if note}<span class="note">{note}</span>{/if}
    </label>

    <div class="control relative">
        {#if children}
            {@render children()}
        {:else if config}
            {@const id = forId ?? ""}
            {@const invalid = !!error}
            {#if config.type === "text"}
                <TextInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "textarea"}
                <TextareaInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "number"}
                <NumberInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "email"}
                <EmailInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "phone"}
                <PhoneInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "date"}
                <DateInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "select"}
                <SelectInput field={config} value={value as string} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "searchable-select"}
                <SearchableSelectInput
                    field={config}
                    value={value as string}
                    {id}
                    {invalid}
                    onChange={change}
                    onBlur={blur}
                />
            {:else if config.type === "multiselect"}
                <MultiselectInput
                    field={config}
                    value={value as string[]}
                    {id}
                    {invalid}
                    onChange={change}
                    onBlur={blur}
                />
            {:else if config.type === "product"}
                <ProductInput field={config} value={value as string[]} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "cascade"}
                <CascadeInput field={config} value={value as string[]} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "checkbox"}
                <CheckboxInput field={config} value={value === true} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "map"}
                <MapInput
                    field={config}
                    value={(value as never) ?? null}
                    {id}
                    {invalid}
                    onChange={change}
                    onBlur={blur}
                />
            {:else if config.type === "document"}
                <DocumentInput field={config} value={null} {id} {invalid} onChange={change} onBlur={blur} />
            {:else if config.type === "file"}
                <FileInput
                    field={config}
                    value={(value as File) ?? null}
                    {id}
                    {invalid}
                    onChange={change}
                    onBlur={blur}
                />
            {:else if config.type === "photo"}
                <PhotoInput
                    field={config}
                    value={(value as File) ?? null}
                    {id}
                    {invalid}
                    onChange={change}
                    onBlur={blur}
                />
            {:else if config.type === "repeater"}
                <RepeaterInput
                    field={config}
                    value={(value as never) ?? []}
                    {id}
                    {invalid}
                    {path}
                    onChange={change}
                    onBlur={blur}
                />
            {/if}
        {/if}
        {#if floating}<span class="stroke" aria-hidden="true"></span>{/if}
    </div>

    {#if error && !quietError}
        <p class="mt-2 flex items-center gap-1 text-caption font-bold text-danger" in:rise={{ y: -4 }}>
            <AppIcon name="warning-circle" size={14} weight="fill" />
            {error}
        </p>
    {/if}
</div>

<style>
    .field {
        --knot: 10px; /* knot centre from the field's top */
        position: relative;
        padding-inline-start: 34px;
    }
    .field.is-floating {
        --knot: 34px;
    }
    .field.is-bare {
        padding-inline-start: 0;
    }
    .field.is-bare::before,
    .field.is-bare::after {
        display: none;
    }
    .is-bare.is-floating .label {
        inset-inline-start: 0;
    }
    .note {
        margin-inline-start: 6px;
        font-size: 12px;
        font-weight: 400;
        color: var(--color-on-surface-variant);
    }
    /* Stretch of thread down to the next stop. */
    .field::before,
    .field::after {
        content: "";
        position: absolute;
        right: 9px;
        top: var(--knot);
        bottom: -62px;
        width: 2px;
        border-radius: 1px;
        pointer-events: none;
    }
    .field::before {
        background: var(--color-outline-variant);
    }
    .field::after {
        background: var(--color-primary);
        transform: scaleY(0);
        transform-origin: top;
        transition: transform var(--duration-hero) var(--ease-decelerate);
    }
    .field.is-done::after {
        transform: none;
    }
    .field.is-last::before,
    .field.is-last::after {
        display: none;
    }

    .knot {
        position: absolute;
        z-index: 1;
        right: 0;
        top: calc(var(--knot) - 10px);
        display: grid;
        place-items: center;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid var(--color-outline);
        background: var(--color-surface-container);
        box-shadow: 0 0 0 4px var(--color-surface-container);
        scale: 0.7;
        transition:
            scale var(--duration-slow) var(--ease-spring),
            background-color var(--duration-base) var(--ease-standard),
            border-color var(--duration-base) var(--ease-standard);
    }
    .tick {
        stroke: var(--color-on-primary);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1 1.02;
        stroke-dashoffset: 1.01;
        transition: stroke-dashoffset var(--duration-slow) var(--ease-decelerate) 120ms;
    }
    .is-done .knot {
        scale: 1;
        border-color: var(--color-primary);
        background: var(--color-primary);
    }
    .is-done .tick {
        stroke-dashoffset: 0;
    }
    .field:focus-within .knot {
        scale: 1;
        border-color: var(--color-secondary);
    }
    .field:not(.is-done):focus-within .knot {
        background: var(--color-secondary-container);
    }
    .is-error .knot {
        scale: 0.85;
        border-color: var(--color-danger);
        background: var(--color-danger-container);
    }

    .label {
        display: block;
        margin-bottom: 10px;
        font-size: 14px;
        line-height: 20px;
        font-weight: 700;
        color: var(--color-on-surface);
    }
    .star {
        margin-inline-start: 4px;
        color: var(--color-danger);
        opacity: 0.75;
    }
    /* Floating label: rests on the line, lifts above it. */
    .is-floating .label {
        position: absolute;
        z-index: 1;
        inset-inline-start: 34px;
        top: 20px;
        margin: 0;
        line-height: 28px;
        max-width: calc(100% - 34px);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 15px;
        font-weight: 400;
        color: var(--color-on-surface-variant);
        transform-origin: top right;
        transition:
            transform var(--duration-base) var(--ease-decelerate),
            color var(--duration-base) var(--ease-standard);
        pointer-events: none;
    }
    .is-floating.is-filled .label,
    .is-floating:focus-within .label {
        transform: translateY(-20px) scale(0.83);
    }
    .is-floating:focus-within .label {
        color: var(--color-secondary);
    }
    .is-error .label {
        color: var(--color-danger);
    }
    .is-floating .control {
        border-bottom: 1.5px solid var(--color-outline-variant);
        transition: border-color var(--duration-base) var(--ease-standard);
    }
    .is-floating.is-error .control {
        border-color: color-mix(in srgb, var(--color-danger) 55%, transparent);
    }
    .stroke {
        position: absolute;
        inset-inline: 0;
        bottom: -1.5px;
        height: 2px;
        border-radius: 1px;
        background: var(--color-secondary);
        transform: scaleX(0);
        transform-origin: right;
        transition: transform var(--duration-hero) var(--ease-decelerate);
        pointer-events: none;
    }
    .field:focus-within .stroke {
        transform: none;
    }
    @media (prefers-reduced-motion: reduce) {
        .field::after,
        .knot,
        .tick,
        .label,
        .stroke {
            transition: none !important;
        }
    }
</style>
