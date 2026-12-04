import { useEffect } from "react";

const EXIT_DURATION_MS = 240;

export default function PortfolioPreloader() {
  useEffect(() => {
    const loader = document.getElementById("portfolio-preloader");
    const root = document.documentElement;
    const prefersReducedMotion = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let removeTimer;

    root.classList.remove("portfolio-is-loading");
    root.classList.add("portfolio-is-ready");

    if (!loader) return undefined;
    if (prefersReducedMotion) {
      loader.remove();
      return undefined;
    }

    loader.classList.add("is-exiting");
    removeTimer = window.setTimeout(() => loader.remove(), EXIT_DURATION_MS);

    return () => {
      window.clearTimeout(removeTimer);
    };
  }, []);

  return null;
}
