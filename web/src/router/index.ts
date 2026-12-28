import { nextTick } from "vue";
import { createRouter, createWebHistory, type RouterHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import EventsPage from "../pages/EventsPage.vue";

declare module "vue-router" {
  interface RouteMeta {
    title?: string;
    requiresAuth?: boolean;
    organiserOnly?: boolean;
  }
}

export const routes = [
  { path: "/", name: "events", component: EventsPage, meta: { title: "Upcoming events" } },
  { path: "/login", name: "login", component: () => import("../pages/LoginPage.vue"), meta: { title: "Log in" } },
  { path: "/events/new", name: "event-new", component: () => import("../pages/NewEventPage.vue"), meta: { title: "New event", requiresAuth: true, organiserOnly: true } },
  { path: "/events/:id(\\d+)", name: "event-detail", component: () => import("../pages/EventDetailPage.vue"), props: true },
  { path: "/my-bookings", name: "my-bookings", component: () => import("../pages/MyBookingsPage.vue"), meta: { title: "My bookings", requiresAuth: true } },
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../pages/NotFoundPage.vue"), meta: { title: "Page not found" } },
];

export function makeRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({ history, routes });

  // This only decides what the browser shows. The API checks the token and the
  // role again on every request: a guard in the browser is not security.
  router.beforeEach(to => {
    const auth = useAuthStore();
    if (to.meta.requiresAuth && !auth.isLoggedIn) {
      return { name: "login", query: { redirect: to.fullPath } };
    }
    if (to.meta.organiserOnly && !auth.isOrganiser) {
      return { name: "events", query: { denied: "1" } };
    }
  });

  // Update the tab title, and move the focus after changing pages
  router.afterEach(async (to, from) => {
    if (to.meta.title) document.title = `${to.meta.title} · Campus Events`;
    if (!from.matched.length || to.path === from.path) return; // first load, or only the query changed
    await nextTick();
    const target = document.querySelector<HTMLElement>("main h1") ?? document.getElementById("main");
    target?.setAttribute("tabindex", "-1");
    target?.focus();
  });

  return router;
}