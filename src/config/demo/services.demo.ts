import { ALL_FIELDS_FORM } from "./all-fields.demo";
import type { FormField, SchemaSection, ServiceDetail, ServiceSummary, ServiceWorkflowStage } from "@/types/services";

/*
 * DEMO services catalogue. Each service defines its OWN required fields, documents,
 * eligibility, declarations, workflow, and (where applicable) a demo fee. None of
 * this content is official; fees are illustrative placeholders, never approved amounts.
 */

const GOVERNORATES = [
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
].map((g) => ({ value: g, label: g }));

const fNationalId: FormField = {
    name: "nationalId",
    label: "رقم الهوية الوطنية الموحدة",
    type: "national-id",
    placeholder: "12 رقماً",
    required: true,
    validation: ["nationalId"],
    hint: "يُقبل الإدخال بالأرقام العربية أو الإنجليزية.",
};

const fFullName: FormField = {
    name: "fullName",
    label: "الاسم الرباعي واللقب",
    type: "text",
    placeholder: "مثال: محمد علي حسن الجبوري",
    required: true,
    validation: ["required", "arabicName"],
};

const fPhone: FormField = {
    name: "phone",
    label: "رقم الهاتف",
    type: "phone",
    placeholder: "07XXXXXXXXX",
    required: true,
    validation: ["phone"],
};

const fGovernorate: FormField = {
    name: "governorate",
    label: "المحافظة",
    type: "select",
    required: true,
    options: GOVERNORATES,
    validation: ["required"],
};

const personalSection: SchemaSection = {
    title: "المعلومات الشخصية",
    fields: [fFullName, fNationalId, fPhone, fGovernorate],
};

const WF_PAYMENT: ServiceWorkflowStage[] = [
    { key: "audit", title: "التدقيق" },
    { key: "payment", title: "الدفع" },
    { key: "data-review", title: "تدقيق البيانات والمستندات" },
    { key: "result", title: "النتيجة النهائية" },
];

const WF_NO_PAYMENT: ServiceWorkflowStage[] = [
    { key: "audit", title: "التدقيق" },
    { key: "data-review", title: "تدقيق البيانات والمستندات" },
    { key: "result", title: "النتيجة النهائية" },
];

const WF_SIMPLE: ServiceWorkflowStage[] = [
    { key: "audit", title: "المراجعة" },
    { key: "result", title: "النتيجة" },
];

/** Placeholder application shared by the ministry's bodies until each defines its own form. */
const GENERIC_REQUEST = {
    requiredDocuments: ["صورة الهوية الوطنية."],
    eligibility: ["أن يكون المتقدم عراقي الجنسية."],
    declarations: ["أقر بأن جميع البيانات المقدمة صحيحة وتحت مسؤوليتي القانونية."],
    fee: null,
    processingTime: "تقديري: من 7 إلى 15 يوم عمل",
    workflow: WF_NO_PAYMENT,
    schema: [
        personalSection,
        {
            title: "تفاصيل الطلب",
            fields: [
                {
                    name: "details",
                    label: "وصف الطلب",
                    type: "textarea",
                    required: true,
                    validation: ["required"],
                },
            ],
        },
    ],
} satisfies Partial<ServiceDetail>;

export const SERVICE_DETAILS: ServiceDetail[] = [
    {
        id: "sp-authority",
        categoryId: "social-protection",
        title: "هيئة الحماية الاجتماعية",
        description: "خدمات المستفيدين من شبكة الحماية الاجتماعية.",
        icon: "users-three",
        logo: "/images/services/social-protection-authority.png",
        availability: "available",
        popularity: 97,
        ...GENERIC_REQUEST,
    },
    {
        id: "sp-retirement",
        categoryId: "social-protection",
        title: "دائرة التقاعد والضمان الاجتماعي للعاملين",
        description: "خدمات التقاعد والضمان الاجتماعي للعاملين.",
        icon: "shield-check",
        logo: "/images/services/retirement.png",
        availability: "available",
        popularity: 96,
        ...GENERIC_REQUEST,
    },
    {
        id: "emp-labour",
        categoryId: "employment",
        title: "دائرة العمل المتميزة",
        description: "خدمات العمل والتشغيل ودعم الباحثين عن عمل.",
        icon: "briefcase",
        logo: "/images/services/employment.png",
        availability: "available",
        popularity: 95,
        ...GENERIC_REQUEST,
    },
    {
        id: "emp-loans",
        categoryId: "employment",
        title: "القروض",
        description: "خدمات القروض لأصحاب المشاريع المسجلة.",
        icon: "hand-coins",
        logo: "/images/services/loans.png",
        availability: "unavailable",
        popularity: 80,
        requiredDocuments: ["صورة الهوية الوطنية.", "وثائق تسجيل المشروع."],
        eligibility: ["أن يمتلك المتقدم مشروعاً مسجلاً لدى الوزارة."],
        declarations: ["أقر بأن جميع البيانات المقدمة صحيحة.", "أتعهد بسداد أقساط القرض في مواعيدها."],
        fee: null,
        processingTime: "تقديري: من 15 إلى 30 يوم عمل",
        workflow: WF_NO_PAYMENT,
        schema: [
            personalSection,
            {
                title: "بيانات القرض",
                fields: [
                    {
                        name: "amount",
                        label: "مبلغ القرض المطلوب (دينار)",
                        type: "number",
                        required: true,
                        validation: ["required", "positiveNumber"],
                    },
                ],
            },
        ],
    },
    {
        id: "emp-health",
        categoryId: "employment",
        title: "المركز الوطني للصحة العامل المهني",
        description: "خدمات الصحة المهنية للعاملين.",
        icon: "first-aid-kit",
        logo: "/images/services/occupational-health.png",
        availability: "available",
        popularity: 94,
        ...GENERIC_REQUEST,
    },
    {
        id: "sp-survivors",
        categoryId: "social-protection",
        title: "مديرية العامة السابقة الناجيات الإيزيديات",
        description: "خدمات الناجيات الإيزيديات.",
        icon: "hand-heart",
        logo: "/images/services/yazidi-survivors.png",
        availability: "available",
        popularity: 93,
        ...GENERIC_REQUEST,
    },
    {
        id: "sp-disability",
        categoryId: "social-protection",
        title: "هيئة الحقوق الاعاقة والاحتياجات الخاصة",
        description: "خدمات ذوي الإعاقة والاحتياجات الخاصة.",
        icon: "wheelchair",
        logo: "/images/services/disability-rights.png",
        availability: "available",
        popularity: 92,
        ...GENERIC_REQUEST,
    },
    {
        id: "emp-project-registration",
        categoryId: "employment",
        title: "إصدار وثائق تسجيل مشروع",
        description: "تعطى هذه الخدمة للراغبين على التقديم واستلام اجازة رسمية بمزاولة المهنة",
        icon: "file-text",
        availability: "available",
        popularity: 98,
        requiredDocuments: ["صورة الهوية الوطنية الموحدة للمتقدم.", "بطاقة السكن أو ما يعادلها.", "وصف مختصر للمشروع."],
        eligibility: ["أن يكون المتقدم عراقي الجنسية ومقيماً داخل العراق.", "ألا يكون المتقدم موظفاً في القطاع العام."],
        declarations: [
            "أقر بأن جميع البيانات والمستندات المقدمة صحيحة وتحت مسؤوليتي القانونية.",
            "أتعهد بإبلاغ الوزارة بأي تغيير يطرأ على بيانات المشروع.",
        ],
        fee: null,
        processingTime: "تقديري: من 10 إلى 20 يوم عمل",
        workflow: WF_NO_PAYMENT,
        schema: [
            personalSection,
            {
                title: "بيانات المشروع",
                fields: [
                    {
                        name: "projectName",
                        label: "اسم المشروع",
                        type: "text",
                        required: true,
                        validation: ["required"],
                    },
                    {
                        name: "projectDescription",
                        label: "وصف المشروع",
                        type: "textarea",
                        required: true,
                        validation: ["required"],
                        constraints: { minLength: 20 },
                    },
                ],
            },
            {
                title: "المستندات",
                fields: [
                    {
                        name: "idCopy",
                        label: "صورة الهوية الوطنية",
                        type: "file",
                        required: true,
                        validation: ["required"],
                    },
                ],
            },
        ],
    },
    {
        id: "sp-annual-statement",
        categoryId: "social-protection",
        title: "البيان السنوي",
        description: "خدمة اثبات الحياة تهدف الى تمكين المستفيدين من تأكيد استمرار استحقاقهم سنوياً.",
        icon: "users-three",
        availability: "available",
        popularity: 90,
        requiredDocuments: ["صورة الهوية الوطنية.", "رقم ملف الحماية الاجتماعية."],
        eligibility: ["أن يكون المتقدم مستفيداً حالياً من راتب الحماية الاجتماعية."],
        declarations: [
            "أقر بأن بيانات البيان السنوي مطابقة لوضعي الحالي.",
            "أتعهد بتحمّل المسؤولية القانونية في حال ثبوت خلاف ذلك.",
        ],
        fee: null,
        processingTime: "تقديري: من 3 إلى 7 أيام عمل",
        workflow: WF_SIMPLE,
        schema: [
            personalSection,
            {
                title: "بيانات الملف",
                fields: [
                    {
                        name: "fileNumber",
                        label: "رقم ملف الحماية",
                        type: "text",
                        required: true,
                        validation: ["required"],
                    },
                ],
            },
        ],
    },
    {
        id: "demo-all-fields",
        categoryId: "employment",
        title: "نموذج تجريبي لكل الحقول",
        description: "خدمة تجريبية تضم كل أنواع حقول النماذج، للاختبار فقط.",
        icon: "list-checks",
        availability: "available",
        popularity: 10,
        ...GENERIC_REQUEST,
        fee: { amount: 5000, currency: "IQD", label: "رسم الخدمة (تجريبي)" },
        fields: ALL_FIELDS_FORM,
    },
];

/** Retired services: no longer offered, kept only so existing requests can still open their form. */
const RETIRED = new Set(["emp-project-registration", "sp-annual-statement", "demo-all-fields"]);

export const SERVICE_SUMMARIES: ServiceSummary[] = SERVICE_DETAILS.filter((s) => !RETIRED.has(s.id)).map((s) => ({
    id: s.id,
    categoryId: s.categoryId,
    title: s.title,
    description: s.description,
    icon: s.icon,
    logo: s.logo,
    availability: s.availability,
    popularity: s.popularity,
}));
