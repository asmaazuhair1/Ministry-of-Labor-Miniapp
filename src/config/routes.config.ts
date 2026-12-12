import type { Component } from "svelte";
import HomePage from "@/pages/home/index.svelte";
import ServicesPage from "@/pages/services/index.svelte";
import CategoryDetailsPage from "@/pages/services/category.svelte";
import ServiceApplyPage from "@/pages/services/apply.svelte";
import RequestsPage from "@/pages/requests/index.svelte";
import RequestDetailsPage from "@/pages/requests/details.svelte";
import AccountPage from "@/pages/account/index.svelte";
import EditProfilePage from "@/pages/account/edit.svelte";
import HelpPage from "@/pages/account/help.svelte";
import PrivacyPage from "@/pages/account/privacy.svelte";
import TermsPage from "@/pages/account/terms.svelte";
import AboutPage from "@/pages/account/about.svelte";
import NotificationsPage from "@/pages/notifications/index.svelte";
import NewsListPage from "@/pages/news/index.svelte";
import NewsDetailsPage from "@/pages/home/news.svelte";
import AnnouncementDetailsPage from "@/pages/home/announcement.svelte";
import LawsPage from "@/pages/laws/index.svelte";
import LawDetailsPage from "@/pages/laws/details.svelte";
import PrimitivesShowcase from "@/pages/dev/primitives.svelte";
import NotFoundPage from "@/pages/not-found/index.svelte";

export interface LayoutConfig {
    showLayout: boolean;
    showBottomNav: boolean;
    showBackButton: boolean;
    showLogo: boolean;
    showBell: boolean;
    pageTitle: string;
}

export interface RouteMeta {
    requiresAuth?: boolean;
}

export interface RouteConfig {
    path: string;
    component: Component;
    layout: LayoutConfig;
    meta?: RouteMeta;
}

export const routes: RouteConfig[] = [
    {
        path: "/",
        component: HomePage,
        layout: {
            showLayout: true,
            showBottomNav: true,
            showBackButton: false,
            showLogo: true,
            showBell: true,
            pageTitle: "",
        },
    },
    {
        path: "/services",
        component: ServicesPage,
        layout: {
            showLayout: true,
            showBottomNav: true,
            showBackButton: false,
            showLogo: false,
            showBell: true,
            pageTitle: "الخدمات الإلكترونية",
        },
    },
    {
        path: "/services/category/:categoryId",
        component: CategoryDetailsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "",
        },
    },
    {
        path: "/services/:serviceId",
        component: ServiceApplyPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "تقديم طلب",
        },
    },
    {
        path: "/requests",
        component: RequestsPage,
        layout: {
            showLayout: true,
            showBottomNav: true,
            showBackButton: false,
            showLogo: false,
            showBell: true,
            pageTitle: "طلباتي",
        },
    },
    {
        path: "/requests/:requestId",
        component: RequestDetailsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "تفاصيل الطلب",
        },
    },
    {
        path: "/account",
        component: AccountPage,
        layout: {
            showLayout: true,
            showBottomNav: true,
            showBackButton: false,
            showLogo: false,
            showBell: false,
            pageTitle: "حسابي",
        },
    },
    {
        path: "/account/edit",
        component: EditProfilePage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "تعديل البيانات الشخصية",
        },
    },
    {
        path: "/account/help",
        component: HelpPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "مركز المساعدة",
        },
    },
    {
        path: "/account/privacy",
        component: PrivacyPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "سياسة الخصوصية",
        },
    },
    {
        path: "/account/terms",
        component: TermsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "الشروط والأحكام",
        },
    },
    {
        path: "/account/about",
        component: AboutPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "حول التطبيق",
        },
    },
    {
        path: "/notifications",
        component: NotificationsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "الإشعارات",
        },
    },
    {
        path: "/news",
        component: NewsListPage,
        layout: {
            showLayout: true,
            showBottomNav: true,
            showBackButton: false,
            showLogo: false,
            showBell: false,
            pageTitle: "الأخبار",
        },
    },
    {
        path: "/news/:newsId",
        component: NewsDetailsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "الخبر",
        },
    },
    {
        path: "/announcements/:announcementId",
        component: AnnouncementDetailsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "الإعلان",
        },
    },
    {
        path: "/laws",
        component: LawsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "القوانين والتعليمات",
        },
    },
    {
        path: "/laws/:lawId",
        component: LawDetailsPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "الوثيقة",
        },
    },
    // Dev-only design-system showcase (stripped from production builds).
    ...(import.meta.env.DEV
        ? [
              {
                  path: "/dev/primitives",
                  component: PrimitivesShowcase,
                  layout: {
                      showLayout: true,
                      showBottomNav: false,
                      showBackButton: true,
                      showLogo: false,
                      showBell: false,
                      pageTitle: "Naseej",
                  },
              },
          ]
        : []),
    {
        path: "*",
        component: NotFoundPage,
        layout: {
            showLayout: true,
            showBottomNav: false,
            showBackButton: true,
            showLogo: false,
            showBell: false,
            pageTitle: "",
        },
    },
];
