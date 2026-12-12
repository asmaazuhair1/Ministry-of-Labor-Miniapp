<script lang="ts">
    import { setContext, tick } from "svelte";
    import { SvelteSet } from "svelte/reactivity";
    import { haptic } from "@/utils/superqi.util";
    import { rise, stagger } from "@/utils/motion";
    import FormField, { FIELD_FORM, type FieldFormContext } from "./form-field.svelte";
    import SubmitDock from "./submit-dock.svelte";
    import FeesNotice from "./fees-notice.svelte";
    import { encodeFieldForm, initialFieldValues, isAnswered } from "../helpers/field-payload";
    import { validateFieldValues } from "../validators/field-rules";
    import { submitServiceForm, type ApplicationResult } from "../service";
    import type { FieldConfig, FieldValues, ProductOption } from "@/types/form-fields";

    /*
     * A service form built from its field schema, on the same living thread as our
     * other forms. Errors appear once a field is left, or for everything on submit.
     * Submitting encodes the answers (files included) as multipart/form-data.
     */
    interface Props {
        serviceId: string;
        fields: FieldConfig[];
        fee: number;
        onSubmitted: (result: ApplicationResult) => void;
    }
    const { serviceId, fields, fee, onSubmitted }: Props = $props();

    // The schema is fixed for the life of the form.
    // svelte-ignore state_referenced_locally
    let values = $state<FieldValues>(initialFieldValues(fields));
    const touched = new SvelteSet<string>();
    let submitted = $state(false);
    let submitting = $state(false);
    let shake = $state(false);

    const errors = $derived(validateFieldValues(fields, values));

    setContext<FieldFormContext>(FIELD_FORM, {
        errorFor: (path) => (submitted || touched.has(path) ? errors[path] : undefined),
        touch: (path) => touched.add(path),
    });

    const answerable = $derived(fields.filter((f) => f.type !== "document"));
    const done = $derived(answerable.filter((f) => isAnswered(f, values[f.name])).length);
    const extras = $derived(
        fields.reduce((sum, f) => {
            if (f.type !== "product") return sum;
            const chosen = (values[f.name] as string[]) ?? [];
            return (
                sum +
                f.options.filter((o: ProductOption) => chosen.includes(o.value)).reduce((s, o) => s + (o.price ?? 0), 0)
            );
        }, 0),
    );

    async function submit() {
        submitted = true;
        if (Object.keys(errors).length) {
            haptic("error");
            shake = false;
            requestAnimationFrame(() => (shake = true));
            await tick();
            document.querySelector("[data-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }
        submitting = true;
        const response = await submitServiceForm(serviceId, encodeFieldForm(fields, values));
        submitting = false;
        haptic("success");
        onSubmitted(response.data);
    }
</script>

<form
    novalidate
    aria-busy={submitting}
    onsubmit={(e) => {
        e.preventDefault();
        if (!submitting) submit();
    }}
>
    <section
        class="flex flex-col gap-7 rounded-frame bg-surface-container px-5 pt-5 pb-7 shadow-e1"
        in:rise={{ delay: stagger(1) }}
    >
        {#each fields as field, i (field.name)}
            <FormField
                config={field}
                value={values[field.name]}
                last={i === fields.length - 1}
                onChange={(v) => (values[field.name] = v)}
            />
        {/each}
    </section>

    <FeesNotice />

    <SubmitDock total={fee + extras} {done} required={answerable.length} {shake} />
</form>
