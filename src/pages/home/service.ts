import { demoRequest } from "@/services/demo-transport";
import { DEMO_ANNOUNCEMENTS } from "@/config/demo/content.demo";
import type { Announcement } from "@/types/content";

/* Home content data layer (DEMO-backed via demoRequest). */

export function getAnnouncements() {
    return demoRequest<Announcement[]>(DEMO_ANNOUNCEMENTS);
}

export function getAnnouncementById(id: string) {
    return demoRequest<Announcement | null>(DEMO_ANNOUNCEMENTS.find((a) => a.id === id) ?? null);
}

// News and laws live in their own features; re-exported here for the Home sections.
export { getLaws, getLawById } from "@/pages/laws/service";
export { getNews, getNewsById } from "@/pages/news/service";
