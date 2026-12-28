import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: false,
    defaultPreloadStaleTime: 0,
  });

  // Keep native history restoration without writing a scroll cache on every pagehide.
  // On first render the router also scrolls to the top, even after a browser reload.
  if (typeof window !== "undefined") {
    let { scrollX, scrollY } = window;
    const remember = () => {
      ({ scrollX, scrollY } = window);
    };
    window.addEventListener("scroll", remember, { passive: true });
    const stop = router.subscribe("onRendered", ({ fromLocation, toLocation }) => {
      stop();
      window.removeEventListener("scroll", remember);
      if (toLocation.hash || (fromLocation && fromLocation.href !== toLocation.href)) return;
      if (scrollX || scrollY) window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
    });
  }

  return router;
};
