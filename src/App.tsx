import { Suspense, useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { NAV_CARDS } from "./data/nav_cards";
import { EllipticalDeck } from "./components/elliptical_deck";
import { LazyPages, loadDeckIndex, preloadRoute, saveDeckIndex } from "./routes/loaders";

export function App() {
  const [path, setPath] = useState(() => window.location.pathname || "/");
  const [savedDeckIndex, setSavedDeckIndex] = useState(() =>
    loadDeckIndex(NAV_CARDS.length)
  );

  // Sync browser Back / Forward buttons with a morph transition
  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname || "/";
      setSavedDeckIndex(loadDeckIndex(NAV_CARDS.length));

      if ("startViewTransition" in document) {
        (document as Document & { startViewTransition: (cb: () => void) => void })
          .startViewTransition(() => {
            flushSync(() => setPath(nextPath));
          });
      } else {
        setPath(nextPath);
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback(
    async (href: string) => {
      if (href === path) return;

      // Record which card led to this route so returning lands back on it
      const matchedIdx = NAV_CARDS.findIndex((c) => c.href === href);
      if (matchedIdx !== -1) {
        saveDeckIndex(matchedIdx, NAV_CARDS.length);
        setSavedDeckIndex(matchedIdx);
      }

      // 1. Keep user on the current page until the target page chunk is buffered
      await preloadRoute(href);

      const update = () => {
        window.history.pushState({}, "", href);
        flushSync(() => setPath(href));
      };

      // 2. Morph into the new page
      if ("startViewTransition" in document) {
        (document as Document & { startViewTransition: (cb: () => void) => void })
          .startViewTransition(update);
      } else {
        update();
      }
    },
    [path]
  );

  const PageComponent = LazyPages[path as keyof typeof LazyPages];

  if (!PageComponent) {
    return (
      <EllipticalDeck
        cards={NAV_CARDS}
        initialIndex={savedDeckIndex}
        onNavigate={navigate}
      />
    );
  }

  return (
    <Suspense fallback={<div className="h-[100dvh] w-screen bg-[#ECEBE4]" />}>
      <PageComponent onBack={() => void navigate("/")} />
    </Suspense>
  );
}

export default App;
