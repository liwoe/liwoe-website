import { useEffect } from "react";
import { NAV_CARDS } from "../data/nav_cards";

export function usePreloadCardImages() {
  useEffect(() => {
    const urls = NAV_CARDS.map((c) => c.image).filter((src): src is string => Boolean(src));
    if (urls.length === 0) return;

    const preload = () => {
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      });
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(preload, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = window.setTimeout(preload, 800);
    return () => window.clearTimeout(timer);
  }, []);
}
