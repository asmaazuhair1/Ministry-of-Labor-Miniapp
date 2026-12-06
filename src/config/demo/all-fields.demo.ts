import type { CascadeOption, FieldConfig, SubmittedField } from "@/types/form-fields";

/*
 * DEMO: one service that uses every form field type, so each can be tried end to
 * end, plus a submitted request for it. Labels and choices are illustrative only.
 */

const GOVERNORATE_NAMES = [
    "بغداد",
    "البصرة",
    "نينوى",
    "أربيل",
    "النجف",
    "كربلاء",
    "ذي قار",
    "الأنبار",
    "ديالى",
    "بابل",
    "واسط",
    "ميسان",
    "المثنى",
    "القادسية",
    "صلاح الدين",
    "كركوك",
    "دهوك",
    "السليمانية",
];

const DISTRICTS: CascadeOption[] = [
    {
        value: "baghdad",
        label: "بغداد",
        children: ["الكرخ", "الرصافة", "الكاظمية", "الأعظمية", "المحمودية", "أبو غريب"].map((l) => ({
            value: l,
            label: l,
        })),
    },
    {
        value: "basra",
        label: "البصرة",
        children: ["البصرة", "الزبير", "القرنة", "أبو الخصيب", "الفاو", "شط العرب"].map((l) => ({
            value: l,
            label: l,
        })),
    },
    {
        value: "najaf",
        label: "النجف",
        children: ["النجف", "الكوفة", "المناذرة"].map((l) => ({ value: l, label: l })),
    },
    {
        value: "karbala",
        label: "كربلاء",
        children: ["كربلاء", "الهندية", "عين التمر"].map((l) => ({ value: l, label: l })),
    },
];

export const ALL_FIELDS_FORM: FieldConfig[] = [
    { name: "first_name", label: "الاسم الأول", type: "text", required: true, maxLength: 40 },
    { name: "second_name", label: "الاسم الثاني", type: "text", required: true, maxLength: 40 },
    { name: "third_name", label: "الاسم الثالث", type: "text", required: true, maxLength: 40 },
    { name: "fourth_name", label: "الاسم الرابع", type: "text", required: true, maxLength: 40 },
    {
        name: "directorate",
        label: "المديرية",
        type: "searchable-select",
        required: true,
        options: GOVERNORATE_NAMES.map((g) => ({ value: g, label: `مديرية ${g}` })),
    },
    { name: "phone", label: "رقم الهاتف", type: "phone", required: true },
    { name: "email", label: "البريد الإلكتروني", type: "email" },
    { name: "family_size", label: "عدد أفراد الأسرة", type: "number", required: true, min: 1, max: 30 },
    { name: "birth_date", label: "تاريخ الميلاد", type: "date", required: true },
    { name: "notes", label: "ملاحظات", type: "textarea", maxLength: 300 },
    {
        name: "gender",
        label: "الجنس",
        type: "select",
        required: true,
        options: [
            { value: "male", label: "ذكر" },
            { value: "female", label: "أنثى" },
        ],
    },
    {
        name: "skills",
        label: "المهارات",
        type: "multiselect",
        options: [
            { value: "electric", label: "كهرباء" },
            { value: "plumbing", label: "سباكة" },
            { value: "carpentry", label: "نجارة" },
            { value: "sewing", label: "خياطة" },
            { value: "computer", label: "حاسوب" },
            { value: "driving", label: "قيادة" },
        ],
    },
    {
        name: "languages",
        label: "اللغات",
        type: "multiselect",
        required: true,
        maxSelections: 2,
        options: [
            { value: "ar", label: "العربية" },
            { value: "ku", label: "الكردية" },
            { value: "en", label: "الإنجليزية" },
            { value: "tr", label: "التركمانية" },
        ],
    },
    {
        name: "residence",
        label: "محل السكن",
        type: "cascade",
        required: true,
        levels: [{ label: "المحافظة" }, { label: "القضاء" }],
        options: DISTRICTS,
    },
    {
        name: "extras",
        label: "خدمات إضافية",
        type: "product",
        options: [
            { value: "certified-copy", label: "نسخة مصدقة من الوثيقة", price: 5000 },
            { value: "translation", label: "ترجمة الوثيقة", price: 15000 },
            { value: "delivery", label: "توصيل الوثيقة", price: 3000 },
        ],
    },
    { name: "home_location", label: "موقع السكن", type: "map", required: true },
    {
        name: "pledge_template",
        label: "نموذج التعهد",
        type: "document",
        hint: "حمّل النموذج واملأه، ثم أرفقه في الحقل التالي.",
        document: { url: "/docs/demo-pledge-form.txt", fileName: "نموذج-التعهد.txt" },
    },
    {
        name: "signed_pledge",
        label: "النموذج بعد ملئه",
        type: "file",
        required: true,
        accept: ["pdf", "png", "jpg", "word", "excel"],
        maxSizeMB: 10,
    },
    { name: "photo", label: "الصورة الشخصية", type: "photo", required: true, maxSizeMB: 10 },
    {
        name: "family_members",
        label: "أفراد الأسرة",
        type: "repeater",
        maxRows: 6,
        fields: [
            { name: "name", label: "الاسم", type: "text", required: true },
            { name: "age", label: "العمر", type: "number", min: 0, max: 120 },
            { name: "birth_date", label: "تاريخ الميلاد", type: "date" },
            { name: "id_copy", label: "صورة الهوية", type: "file", accept: ["jpg", "png", "pdf"], maxSizeMB: 10 },
        ],
    },
    { name: "agree", label: "أتعهد بصحة المعلومات المقدمة", type: "checkbox", required: true },
];

/** A submitted request for the demo service, with one empty answer to show "—". */
export const ALL_FIELDS_SUBMITTED: SubmittedField[] = [
    { name: "first_name", label: "الاسم الأول", type: "text", value: "أسماء" },
    { name: "second_name", label: "الاسم الثاني", type: "text", value: "زهير" },
    { name: "third_name", label: "الاسم الثالث", type: "text", value: "عبد الله" },
    { name: "fourth_name", label: "الاسم الرابع", type: "text", value: "حسن" },
    { name: "directorate", label: "المديرية", type: "searchable-select", value: ["مديرية بغداد"] },
    { name: "phone", label: "رقم الهاتف", type: "phone", value: "07766541290" },
    { name: "email", label: "البريد الإلكتروني", type: "email", value: null },
    { name: "family_size", label: "عدد أفراد الأسرة", type: "number", value: "5" },
    { name: "birth_date", label: "تاريخ الميلاد", type: "date", value: "1994-03-18" },
    { name: "notes", label: "ملاحظات", type: "textarea", value: "يرجى التواصل في الفترة الصباحية." },
    { name: "gender", label: "الجنس", type: "select", value: ["أنثى"] },
    { name: "skills", label: "المهارات", type: "multiselect", value: ["حاسوب", "خياطة"] },
    { name: "languages", label: "اللغات", type: "multiselect", value: ["العربية", "الإنجليزية"] },
    { name: "residence", label: "محل السكن", type: "cascade", value: ["بغداد", "الكرخ"] },
    { name: "extras", label: "خدمات إضافية", type: "product", value: ["نسخة مصدقة من الوثيقة"] },
    { name: "home_location", label: "موقع السكن", type: "map", value: { lat: 33.3128, lng: 44.3615 } },
    {
        name: "pledge_template",
        label: "نموذج التعهد",
        type: "document",
        value: { url: "/docs/demo-pledge-form.txt", fileName: "نموذج-التعهد.txt" },
    },
    {
        name: "signed_pledge",
        label: "النموذج بعد ملئه",
        type: "file",
        value: { name: "pledge-signed.pdf", sizeBytes: 482000 },
    },
    {
        name: "photo",
        label: "الصورة الشخصية",
        type: "photo",
        value: { name: "photo.jpg", url: "/demo/applicant-photo.svg", isImage: true, sizeBytes: 182000 },
    },
    {
        name: "family_members",
        label: "أفراد الأسرة",
        type: "repeater",
        value: [
            [
                { name: "name", label: "الاسم", type: "text", value: "زينب" },
                { name: "age", label: "العمر", type: "number", value: "12" },
                { name: "birth_date", label: "تاريخ الميلاد", type: "date", value: "2014-09-02" },
                {
                    name: "id_copy",
                    label: "صورة الهوية",
                    type: "file",
                    value: { name: "zainab-id.pdf", sizeBytes: 230000 },
                },
            ],
            [
                { name: "name", label: "الاسم", type: "text", value: "علي" },
                { name: "age", label: "العمر", type: "number", value: "8" },
                { name: "birth_date", label: "تاريخ الميلاد", type: "date", value: null },
                { name: "id_copy", label: "صورة الهوية", type: "file", value: null },
            ],
        ],
    },
    { name: "agree", label: "أتعهد بصحة المعلومات المقدمة", type: "checkbox", value: true },
];
