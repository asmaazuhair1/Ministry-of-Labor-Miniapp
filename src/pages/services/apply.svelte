<script lang="ts">
    import { tick } from "svelte";
    import AppIcon from "@/components/app-icon.svelte";
    import EmptyState from "@/components/empty-state.svelte";
    import Skeleton from "@/components/loading/skeleton.svelte";
    import Button from "@/components/ui/button.svelte";
    import Sheet from "@/components/ui/sheet.svelte";
    import SuccessMark from "@/components/ui/success-mark.svelte";
    import { lineClass } from "./components/field-styles";
    import SubmitDock from "./components/submit-dock.svelte";
    import FeesNotice from "./components/fees-notice.svelte";
    import ServiceHero from "./components/service-hero.svelte";
    import FormField from "./components/form-field.svelte";
    import DynamicForm from "./components/dynamic-form.svelte";
    import FileUpload from "./components/file-upload.svelte";
    import SearchableSelect from "./components/searchable-select.svelte";
    import ChoiceOption from "./components/choice-option.svelte";
    import LocationPicker, { type PickedLocation } from "@/components/map/map-picker.svelte";
    import { createQuery } from "@/hooks/create-query.svelte";
    import { rise, stagger } from "@/utils/motion";
    import { back, go, goReplace } from "@/utils/navigation";
    import { haptic } from "@/utils/superqi.util";
    import { convertArabicToEnglishNumbers } from "@/utils/arabic-to-english-numbers";
    import { getCategories, getServiceById, submitApplication, type ApplicationResult } from "./service";
    import {
        BASE_FEE,
        EDUCATION_OPTIONS,
        LEGAL_PLEDGE_TEXT,
        PRIOR_PLEDGE_OPTIONS,
        SPECIALTIES,
        WORKERS_OPTION,
    } from "@/config/demo/application-form.demo";
    import type { ServiceCategory, ServiceDetail } from "@/types/services";

    interface Props {
        params?: { serviceId?: string };
    }
    const { params }: Props = $props();

    const query = createQuery<ServiceDetail | null>({
        key: "service-apply",
        fetcher: () => getServiceById(params?.serviceId ?? ""),
    });
    const categoriesQuery = createQuery<ServiceCategory[]>({ key: "categories", fetcher: getCategories });
    const service = $derived(query.data ?? null);
    const categoryTitle = $derived((categoriesQuery.data ?? []).find((c) => c.id === service?.categoryId)?.title ?? "");

    // ---- Form definition -------------------------------------------------
    const PROJECT_ADDRESS = [
        { name: "projectArea", label: "عنوان المشروع / اسم المنطقة", placeholder: "" },
        { name: "projectMahalla", label: "عنوان المشروع / المحلة", placeholder: "محلة" },
        { name: "projectZuqaq", label: "عنوان المشروع / الزقاق", placeholder: "زقاق" },
        { name: "projectNumber", label: "عنوان المشروع / رقم", placeholder: "رقم" },
    ];
    const OWNER_ADDRESS = [
        { name: "ownerArea", label: "عنوان صاحب المشروع / المنطقة", placeholder: "" },
        { name: "ownerMahalla", label: "عنوان صاحب المشروع / المحلة", placeholder: "محلة" },
        { name: "ownerZuqaq", label: "عنوان صاحب المشروع / الزقاق", placeholder: "زقاق" },
        { name: "ownerNumber", label: "عنوان صاحب المشروع / رقم", placeholder: "رقم" },
    ];
    const ID_FILES = [
        { name: "nationalIdFront", label: "البطاقة الوطنية وجه امامي" },
        { name: "nationalIdBack", label: "البطاقة الوطنية وجه خلفي" },
        { name: "residenceFront", label: "بطاقة السكن وجه امامي" },
        { name: "residenceBack", label: "بطاقة السكن وجه خلفي" },
        { name: "leaseContract", label: "عقد الايجار او وصل جباية" },
    ];
    const TEXT_FIELDS = ["phone", "projectName", "specialty", "ownerName", "birthDate"].concat(
        PROJECT_ADDRESS.map((f) => f.name),
        OWNER_ADDRESS.map((f) => f.name),
    );
    const FILE_FIELDS = [...ID_FILES.map((f) => f.name), "educationProof"];

    // ---- Form state ------------------------------------------------------
    let values = $state<Record<string, string>>(Object.fromEntries(TEXT_FIELDS.map((n) => [n, ""])));
    let files = $state<Record<string, File | null>>(Object.fromEntries(FILE_FIELDS.map((n) => [n, null])));
    let location = $state<PickedLocation | null>(null);
    let priorPledge = $state("");
    let education = $state("");
    let hasWorkers = $state(false);
    let legalPledge = $state(false);
    let errors = $state<Record<string, string>>({});

    const total = $derived(
        BASE_FEE +
            (PRIOR_PLEDGE_OPTIONS.find((o) => o.value === priorPledge)?.fee ?? 0) +
            (EDUCATION_OPTIONS.find((o) => o.value === education)?.fee ?? 0) +
            (hasWorkers ? (WORKERS_OPTION.fee ?? 0) : 0),
    );

    // Required answers: text fields, files, plus location, two choices and the pledge.
    const REQUIRED_COUNT = TEXT_FIELDS.length + FILE_FIELDS.length + 4;
    const filledCount = $derived(
        TEXT_FIELDS.filter((n) => values[n].trim()).length +
            FILE_FIELDS.filter((n) => files[n]).length +
            [location, priorPledge, education, legalPledge].filter(Boolean).length,
    );

    function setValue(name: string, value: string) {
        values[name] = value;
        if (errors[name]) delete errors[name];
    }

    function setFile(name: string, file: File | null) {
        files[name] = file;
        if (errors[name]) delete errors[name];
    }

    function validate(): Record<string, string> {
        const next: Record<string, string> = {};
        const required = "هذا الحقل مطلوب";
        for (const name of TEXT_FIELDS) {
            if (!values[name].trim()) next[name] = required;
        }
        const phone = convertArabicToEnglishNumbers(values.phone).replace(/\s/g, "").replace(/^0/, "");
        if (phone && !/^7\d{9}$/.test(phone)) next.phone = "رقم هاتف غير صحيح (مثال: 7XXXXXXXXX)";
        for (const name of FILE_FIELDS) {
            if (!files[name]) next[name] = "يرجى إرفاق الملف";
        }
        if (!location) next.location = "يرجى تحديد موقع المشروع على الخريطة";
        if (!priorPledge) next.priorPledge = "يرجى اختيار أحد الخيارات";
        if (!education) next.education = "يرجى اختيار أحد الخيارات";
        if (!legalPledge) next.legalPledge = "يجب الموافقة على التعهد القانوني";
        return next;
    }

    const breakdown = $derived(
        [
            { label: "رسم الخدمة", amount: BASE_FEE },
            { label: "لا يوجد تعهد سابق", amount: PRIOR_PLEDGE_OPTIONS.find((o) => o.value === priorPledge)?.fee ?? 0 },
            { label: "شهادة اخرى", amount: EDUCATION_OPTIONS.find((o) => o.value === education)?.fee ?? 0 },
            { label: "يوجد عمال", amount: hasWorkers ? (WORKERS_OPTION.fee ?? 0) : 0 },
        ].filter((line) => line.amount > 0),
    );

    // ---- Submit ----------------------------------------------------------
    let submitting = $state(false);
    let confirmOpen = $state(false);
    let shake = $state(false);
    let result = $state<ApplicationResult | null>(null);

    async function handleSubmit() {
        errors = validate();
        if (Object.keys(errors).length) {
            haptic("error");
            shake = false;
            requestAnimationFrame(() => (shake = true));
            await tick();
            document.querySelector("[data-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }
        confirmOpen = true;
    }

    async function finalize() {
        if (!service) return;
        submitting = true;
        const payload: Record<string, string | number> = { ...values, priorPledge, education, total };
        if (hasWorkers) payload.workers = WORKERS_OPTION.value;
        if (location) {
            payload.lat = location.lat;
            payload.lng = location.lng;
        }
        const response = await submitApplication(service.id, payload, true);
        submitting = false;
        confirmOpen = false;
        result = response.data;
        window.scrollTo({ top: 0 });
    }

    const money = (n: number) => `${n.toLocaleString("en-US")} د.ع`;
</script>

{#if query.isLoading}
    <div class="px-gutter pt-5 flex flex-col gap-4">
        <Skeleton class="h-[172px] rounded-frame" />
        <Skeleton class="h-[420px] rounded-frame" />
    </div>
{:else if !service}
    <EmptyState
        icon="file-text"
        title="الخدمة غير موجودة"
        description="تعذّر العثور على هذه الخدمة."
        actionLabel="العودة إلى الخدمات"
        onAction={() => goReplace("/services")}
    />
{:else if result}
    <!-- Success moment -->
    <div class="px-gutter py-12 flex flex-col items-center text-center">
        <SuccessMark size={96} />
        <h1 class="mt-7 text-title-1 text-on-surface" in:rise={{ delay: stagger(4) }}>تم تقديم طلبك</h1>
        <p class="mt-2 max-w-xs text-body text-on-surface-variant" in:rise={{ delay: stagger(5) }}>
            وصل طلب «{service.title}». ستصلك إشعارات مع كل مرحلة.
        </p>
        <div class="mt-6 w-full rounded-frame bg-surface-container p-4 shadow-e1" in:rise={{ delay: stagger(6) }}>
            <p class="text-caption text-on-surface-muted">الرقم المرجعي</p>
            <p class="mt-1 text-title-2 text-primary tracking-wide" dir="ltr">{result.reference}</p>
        </div>
        <div class="mt-8 w-full flex flex-col gap-2" in:rise={{ delay: stagger(7) }}>
            <Button class="rounded-frame" size="lg" block onclick={() => go("/requests")}>متابعة طلباتي</Button>
            <Button class="rounded-frame" variant="ghost" block onclick={() => goReplace("/services")}
                >العودة إلى الخدمات</Button
            >
        </div>
    </div>
{:else if service.fields}
    <!-- Schema-driven form: every field type -->
    <div class="px-gutter pt-4 pb-40">
        <ServiceHero {service} {categoryTitle} fee={service.fee?.amount ?? 0} />
        <DynamicForm
            serviceId={service.id}
            fields={service.fields}
            fee={service.fee?.amount ?? 0}
            onSubmitted={(r) => {
                result = r;
                window.scrollTo({ top: 0 });
            }}
        />
    </div>
{:else}
    <div class="px-gutter pt-4 pb-40">
        <ServiceHero {service} {categoryTitle} fee={BASE_FEE} />

        <form
            novalidate
            onsubmit={(e) => {
                e.preventDefault();
                handleSubmit();
            }}
            class="flex flex-col gap-4"
        >
            <!-- One continuous form on one living thread, no sub-sections -->
            <section
                class="rounded-frame bg-surface-container px-5 pt-5 pb-7 shadow-e1 flex flex-col gap-7"
                in:rise={{ delay: stagger(1) }}
            >
                <FormField label="رقم الهاتف" forId="phone" floating done={!!values.phone.trim()} error={errors.phone}>
                    <div class="flex items-center gap-3">
                        <input
                            id="phone"
                            type="tel"
                            inputmode="numeric"
                            autocomplete="tel"
                            placeholder="ادخل رقم الهاتف"
                            value={values.phone}
                            oninput={(e) => setValue("phone", e.currentTarget.value)}
                            class={lineClass("min-w-0 flex-1 tabular-nums")}
                        />
                        <span class="shrink-0 pt-[18px] text-[15px] font-bold text-primary" dir="ltr">+964</span>
                    </div>
                </FormField>

                <FormField
                    label="اسم المشروع"
                    forId="projectName"
                    floating
                    done={!!values.projectName.trim()}
                    error={errors.projectName}
                >
                    <input
                        id="projectName"
                        type="text"
                        placeholder=" "
                        value={values.projectName}
                        oninput={(e) => setValue("projectName", e.currentTarget.value)}
                        class={lineClass()}
                    />
                </FormField>

                <FormField
                    label="الاختصاص"
                    forId="specialty"
                    floating
                    done={!!values.specialty}
                    error={errors.specialty}
                >
                    <SearchableSelect
                        id="specialty"
                        value={values.specialty}
                        options={SPECIALTIES}
                        onChange={(v) => setValue("specialty", v)}
                    />
                </FormField>

                <FormField
                    label="اسم صاحب المشروع الكامل"
                    forId="ownerName"
                    floating
                    done={!!values.ownerName.trim()}
                    error={errors.ownerName}
                >
                    <input
                        id="ownerName"
                        type="text"
                        autocomplete="name"
                        placeholder=" "
                        value={values.ownerName}
                        oninput={(e) => setValue("ownerName", e.currentTarget.value)}
                        class={lineClass()}
                    />
                </FormField>

                <FormField
                    label="تاريخ الميلاد"
                    forId="birthDate"
                    floating
                    done={!!values.birthDate}
                    error={errors.birthDate}
                >
                    <div class="relative flex h-[58px] items-center pt-[18px]">
                        <span class="flex-1 text-[16px] font-bold text-on-surface">
                            {values.birthDate
                                ? new Date(values.birthDate).toLocaleDateString("ar-IQ-u-nu-latn", {
                                      dateStyle: "long",
                                  })
                                : ""}
                        </span>
                        <AppIcon name="calendar" size={18} class="shrink-0 -translate-y-1 text-on-surface-muted" />
                        <input
                            id="birthDate"
                            type="date"
                            max={new Date().toISOString().slice(0, 10)}
                            value={values.birthDate}
                            onclick={(e) => e.currentTarget.showPicker?.()}
                            onchange={(e) => setValue("birthDate", e.currentTarget.value)}
                            class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        />
                    </div>
                </FormField>

                <FormField label="العنوان المفصل للمشروع" done={!!location} error={errors.location}>
                    <LocationPicker
                        value={location}
                        invalid={!!errors.location}
                        onChange={(v) => {
                            location = v;
                            delete errors.location;
                        }}
                    />
                </FormField>

                {#each [...PROJECT_ADDRESS, ...OWNER_ADDRESS] as field (field.name)}
                    <FormField
                        label={field.label}
                        forId={field.name}
                        floating
                        done={!!values[field.name].trim()}
                        error={errors[field.name]}
                    >
                        <input
                            id={field.name}
                            type="text"
                            placeholder={field.placeholder || " "}
                            value={values[field.name]}
                            oninput={(e) => setValue(field.name, e.currentTarget.value)}
                            class={lineClass()}
                        />
                    </FormField>
                {/each}

                {#each ID_FILES as field (field.name)}
                    <FormField
                        label={field.label}
                        forId={field.name}
                        done={!!files[field.name]}
                        error={errors[field.name]}
                        quietError
                    >
                        <FileUpload
                            id={field.name}
                            file={files[field.name]}
                            error={errors[field.name]}
                            onChange={(f) => setFile(field.name, f)}
                        />
                    </FormField>
                {/each}

                <FormField label="هل يوجد تعهد قانوني سابق ؟" done={!!priorPledge} error={errors.priorPledge}>
                    <div class="flex flex-col gap-2" role="radiogroup" aria-label="هل يوجد تعهد قانوني سابق ؟">
                        {#each PRIOR_PLEDGE_OPTIONS as option (option.value)}
                            <ChoiceOption
                                radio
                                label={option.label}
                                fee={option.fee}
                                checked={priorPledge === option.value}
                                invalid={!!errors.priorPledge}
                                onToggle={() => {
                                    priorPledge = priorPledge === option.value ? "" : option.value;
                                    delete errors.priorPledge;
                                }}
                            />
                        {/each}
                    </div>
                </FormField>

                <FormField label="التحصيل الدراسي لصاحب المشروع" done={!!education} error={errors.education}>
                    <div class="flex flex-col gap-2" role="radiogroup" aria-label="التحصيل الدراسي لصاحب المشروع">
                        {#each EDUCATION_OPTIONS as option (option.value)}
                            <ChoiceOption
                                radio
                                label={option.label}
                                fee={option.fee}
                                checked={education === option.value}
                                invalid={!!errors.education}
                                onToggle={() => {
                                    education = education === option.value ? "" : option.value;
                                    delete errors.education;
                                }}
                            />
                        {/each}
                    </div>
                </FormField>

                <FormField
                    label="صورة عن الشهادة او تأييد التحصيل الدراسي"
                    forId="educationProof"
                    done={!!files.educationProof}
                    error={errors.educationProof}
                    quietError
                >
                    <FileUpload
                        id="educationProof"
                        file={files.educationProof}
                        error={errors.educationProof}
                        onChange={(f) => setFile("educationProof", f)}
                    />
                </FormField>

                <FormField label="عدد العمال ان وجد" done={hasWorkers} required={false}>
                    <ChoiceOption
                        label={WORKERS_OPTION.label}
                        fee={WORKERS_OPTION.fee}
                        checked={hasWorkers}
                        onToggle={() => (hasWorkers = !hasWorkers)}
                    />
                </FormField>

                <FormField label="التعهد القانوني" done={legalPledge} error={errors.legalPledge} last>
                    <ChoiceOption
                        label={LEGAL_PLEDGE_TEXT}
                        checked={legalPledge}
                        invalid={!!errors.legalPledge}
                        onToggle={() => {
                            legalPledge = !legalPledge;
                            delete errors.legalPledge;
                        }}
                    />
                </FormField>
            </section>

            <FeesNotice />

            <!-- Floating submit dock (thumb zone): live total, form progress, one action -->
            <SubmitDock {total} done={filledCount} required={REQUIRED_COUNT} {shake} />
        </form>
    </div>

    <Sheet open={confirmOpen} title="تأكيد إرسال الطلب" onClose={() => (confirmOpen = false)}>
        <p class="text-body text-on-surface-variant">{service.title}</p>
        <ul class="mt-4 flex flex-col divide-y divide-outline-variant rounded-frame bg-surface-container-high px-4">
            {#each breakdown as line (line.label)}
                <li class="flex items-center justify-between py-3 text-body">
                    <span class="text-on-surface-variant">{line.label}</span>
                    <span class="text-on-surface tabular-nums">{money(line.amount)}</span>
                </li>
            {/each}
            <li class="flex items-center justify-between py-3">
                <span class="text-label text-on-surface">المجموع</span>
                <span class="text-headline text-primary tabular-nums">{money(total)}</span>
            </li>
        </ul>
        <p class="mt-3 text-caption text-on-surface-muted">نسخة تجريبية — لن يتم أي دفع حقيقي.</p>
        <div class="mt-5 flex flex-col gap-2">
            <Button class="rounded-frame" size="lg" block loading={submitting} onclick={finalize}>تأكيد وإرسال</Button>
            <Button class="rounded-frame" variant="ghost" block onclick={() => (confirmOpen = false)}
                >تعديل الطلب</Button
            >
        </div>
    </Sheet>
{/if}
