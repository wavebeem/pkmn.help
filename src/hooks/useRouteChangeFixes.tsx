import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

type ScrollPositions = {
  content: number;
  root: number;
};

const positions = new Map<string, ScrollPositions>();

/**
 * We scroll `#content` on desktop instead of `:root`, so React Router's scroll
 * restoration doesn't work for us. If we ever change that, we can use their
 * component:
 *
 * ```tsx
 * <ScrollRestoration getKey={(location) => location.pathname} />
 * ```
 */
export function useRouteChangeFixes(): void {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    const content = document.querySelector("#content");
    const root = document.documentElement;
    if (!content) {
      return;
    }

    if (hash === "") {
      const saved = positions.get(pathname);
      if (saved) {
        content.scrollTo(0, saved.content);
        root.scrollTo(0, saved.root);
      } else {
        content.scrollTo(0, 0);
        root.scrollTo(0, 0);
      }
    }

    const save = () => {
      positions.set(pathname, {
        content: content.scrollTop,
        root: root.scrollTop,
      });
    };
    const ctrl = new AbortController();
    document.addEventListener("scroll", save, {
      // Scroll events don't bubble
      capture: true,
      passive: true,
      signal: ctrl.signal,
    });
    return () => {
      ctrl.abort();
    };
  }, [pathname, hash]);
}
