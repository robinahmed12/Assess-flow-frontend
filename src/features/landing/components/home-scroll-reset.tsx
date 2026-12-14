"use client";

import { useEffect } from "react";

export function HomeScrollReset() {
  useEffect(() => {
    let frame = 0;

    function resetScroll() {
      window.cancelAnimationFrame(frame);
      // Run after the router or browser has applied its scroll restoration.
      frame = window.requestAnimationFrame(() => {
        if (!window.location.hash) {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      });
    }

    resetScroll();
    window.addEventListener("pageshow", resetScroll);

    return () => {
      window.removeEventListener("pageshow", resetScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
