import type { ServiceCategory } from "@/types/services";

/** DEMO service categories. Structure mirrors the future backend taxonomy. */
export const DEMO_CATEGORIES: ServiceCategory[] = [
    {
        id: "social-protection",
        title: "هيئة الحماية الاجتماعية",
        description: "خدمات المستفيدين من شبكة الحماية الاجتماعية.",
        icon: "users-three",
        logo: "/images/categories/social-protection.png",
        accent: "primary",
    },
    {
        id: "retirement",
        title: "دائرة التقاعد والضمان الاجتماعي للعاملين",
        description: "خدمات التقاعد والضمان الاجتماعي للعاملين.",
        icon: "shield-check",
        logo: "/images/categories/retirement.png",
        accent: "secondary",
    },
    {
        id: "employment",
        title: "دائرة العمل المتميزة",
        description: "خدمات العمل والتشغيل والتدريب المهني ودعم المشاريع.",
        icon: "briefcase",
        logo: "/images/categories/employment.png",
        accent: "tertiary",
    },
    {
        id: "loans",
        title: "القروض",
        description: "خدمات القروض.",
        icon: "hand-coins",
        logo: "/images/categories/loans.png",
        accent: "payment",
    },
    {
        id: "occupational-health",
        title: "المركز الوطني للصحة العامل المهني",
        description: "خدمات الصحة المهنية للعاملين.",
        icon: "first-aid-kit",
        logo: "/images/categories/occupational-health.png",
        accent: "info",
    },
    {
        id: "yazidi-survivors",
        title: "مديرية العامة السابقة الناجيات الإيزيديات",
        description: "خدمات الناجيات الإيزيديات.",
        icon: "hand-heart",
        logo: "/images/categories/yazidi-survivors.png",
        accent: "review",
    },
    {
        id: "disability-rights",
        title: "هيئة الحقوق الاعاقة والاحتياجات الخاصة",
        description: "خدمات ذوي الإعاقة والاحتياجات الخاصة.",
        icon: "wheelchair",
        logo: "/images/categories/disability-rights.png",
        accent: "success",
    },
];
