import { lazy } from "react";

export const routeLoaders = {
  "/about": () => import("../pages/About"),
  "/projects": () => import("../pages/Projects"),
  "/blog": () => import("../pages/Blog"),
  //"/workflow": () => import("../pages/Workflow"),
  //"/legal": () => import("../pages/Legal"),
} as const;

export type AppRoute = "/" | keyof typeof routeLoaders;

export const LazyPages = {
  "/about": lazy(routeLoaders["/about"]),
  "/projects": lazy(routeLoaders["/projects"]),
  "/blog": lazy(routeLoaders["/blog"]),
  //"/workflow": lazy(routeLoaders["/workflow"]),
  //"/legal": lazy(routeLoaders["/legal"]),
};

const preloaded = new Set<string>();

export async function preloadRoute(href: string) {
  if (!(href in routeLoaders) || preloaded.has(href)) return;
  await routeLoaders[href as keyof typeof routeLoaders]();
  preloaded.add(href);
}

const DECK_INDEX_KEY = "liwoe:deck_index";

export function saveDeckIndex(index: number, cardCount: number) {
  if (cardCount <= 0) return;
  const clamped = Math.max(0, Math.min(cardCount - 1, Math.round(index)));
  try {
    window.sessionStorage.setItem(DECK_INDEX_KEY, String(clamped));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function loadDeckIndex(cardCount: number): number {
  if (cardCount <= 0) return 0;
  try {
    const raw = window.sessionStorage.getItem(DECK_INDEX_KEY);
    if (raw === null) return 0;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.min(cardCount - 1, Math.round(parsed)));
  } catch {
    return 0;
  }
}

