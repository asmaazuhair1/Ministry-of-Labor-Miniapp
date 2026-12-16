/*
 * DRAFT legal copy. It describes how this demo actually behaves and is NOT official
 * wording: replace it with the ministry's approved text before launch.
 */
export interface LegalChapter {
    icon: string;
    title: string;
    paragraphs: string[];
}

/** When the privacy policy was last revised (ISO date). */
export const PRIVACY_UPDATED = "2026-11-01";

export const PRIVACY_CHAPTERS: LegalChapter[] = [
    {
        icon: "identification-card",
        title: "ما البيانات التي نطلبها؟",
        paragraphs: [
            "البيانات التي تدخلها بنفسك عند تقديم طلب: الاسم ورقم الهاتف وبيانات الهوية والعنوان والمستندات المرفقة.",
            "لا نطلب إلا ما تحتاجه الخدمة التي اخترتها.",
        ],
    },
    {
        icon: "target",
        title: "لماذا نستخدمها؟",
        paragraphs: ["لدراسة طلبك ومتابعة مراحله وإشعارك بما يستجد عليه."],
    },
    {
        icon: "translate",
        title: "ماذا يُحفظ على جهازك؟",
        paragraphs: ["لغة التطبيق التي اخترتها، حتى لا نسألك عنها في كل مرة."],
    },
    {
        icon: "map-pin",
        title: "الخرائط والموقع",
        paragraphs: [
            "تُحمَّل الخريطة من مزوّد خرائط خارجي، وإذا بحثت عن موقع يُرسَل نص البحث إليه.",
            "تحديد موقعك اختيار لك، ويمكنك وضع العلامة على الخريطة بنفسك.",
        ],
    },
    {
        icon: "shield-check",
        title: "حقوقك",
        paragraphs: ["يمكنك مراجعة ما قدّمته من صفحة تفاصيل الطلب، وطلب تحديثه ما دام الطلب قيد المعالجة."],
    },
];

export const TERMS_CHAPTERS: LegalChapter[] = [
    {
        icon: "handshake",
        title: "قبول الشروط",
        paragraphs: [
            "باستخدامك التطبيق فإنك توافق على هذه الشروط. إن لم توافق عليها، يرجى عدم تقديم الطلبات من خلاله.",
        ],
    },
    {
        icon: "seal-check",
        title: "صحة المعلومات",
        paragraphs: [
            "أنت مسؤول عن صحة البيانات والمستندات التي تقدمها.",
            "قد يُعاد الطلب أو يُرفض إذا كانت المعلومات ناقصة أو غير صحيحة.",
        ],
    },
    {
        icon: "wallet",
        title: "الرسوم والمدد",
        paragraphs: ["تظهر الرسوم قبل إرسال الطلب. المدد المذكورة تقديرية وقد تختلف بحسب كل معاملة."],
    },
    {
        icon: "shield-star",
        title: "الاستخدام السليم",
        paragraphs: ["يُستخدم التطبيق لأغراض الخدمة فقط، ولا يجوز تقديم طلبات باسم الغير دون تخويل."],
    },
    {
        icon: "pencil",
        title: "تعديل الشروط",
        paragraphs: ["قد تُحدَّث هذه الشروط، وتُنشر النسخة الأحدث في هذه الصفحة."],
    },
];
