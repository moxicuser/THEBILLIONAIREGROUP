"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Reveal-on-scroll, ported from the static site but scroll-driven so anchor
 * jumps and fast scrolling never leave content invisible above the viewport.
 */
export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    const timers: number[] = [];

    const reveal = () => {
      frame = 0;
      // Reveal anything that has entered the viewport (plus a hair of lead-in),
      // so anchor jumps never leave content sitting visible but transparent.
      const limit = window.innerHeight * 1.02;
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")
        .forEach((item) => {
          if (item.offsetParent === null) return; // hidden route kept by the router
          const rect = item.getBoundingClientRect();
          if (rect.top < limit) item.classList.add("is-in");
        });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(reveal);
    };

    // A deep link such as `/logistics#quote` can scroll after hydration, so
    // re-check once the browser has settled rather than relying on a scroll
    // event that may have fired before this listener existed.
    const scheduleSettled = () => {
      schedule();
      timers.push(window.setTimeout(schedule, 250));
      timers.push(window.setTimeout(schedule, 800));
    };

    reveal();
    if (document.readyState === "complete") {
      scheduleSettled();
    } else {
      window.addEventListener("load", scheduleSettled, { once: true });
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", scheduleSettled);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("load", scheduleSettled);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", scheduleSettled);
    };
  }, [pathname]);

  return null;
}
