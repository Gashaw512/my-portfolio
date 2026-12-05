import { useEffect } from "react";

const MINIMUM_DISPLAY_MS = 900;
const EXIT_DURATION_MS = 300;

export default function PortfolioPreloader() {
  useEffect(() => {
    const loader = document.getElementById("portfolio-preloader");
    const root = document.documentElement;
    const prefersReducedMotion = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let removeTimer;
    const startupFailed = Boolean(loader && loader.classList.contains("is-error"));

    if (startupFailed) {
      loader.classList.remove("is-error");
      const error = document.getElementById("portfolio-load-error");
      const status = loader.querySelector(".preloader-status");
      if (error) error.hidden = true;
      if (status) status.textContent = "LOADING DIGITAL EXPERIENCE";
    }

    root.classList.remove("portfolio-is-loading");
    root.classList.add("portfolio-is-ready");

    if (!loader) return undefined;
    loader.setAttribute("aria-busy", "false");
    if (prefersReducedMotion) {
      loader.remove();
      return undefined;
    }

    let active = true;
    const beginExit = () => {
      if (!active || !loader.isConnected || loader.classList.contains("is-error")) return;
      loader.classList.add("is-exiting");
      removeTimer = window.setTimeout(() => loader.remove(), EXIT_DURATION_MS);
    };
    const now = window.performance && typeof window.performance.now === "function"
      ? window.performance.now()
      : 0;
    const startedAt = Number(loader.dataset.startedAt);
    const elapsed = Number.isFinite(startedAt) && now >= startedAt ? now - startedAt : 0;
    const remaining = Math.max(0, MINIMUM_DISPLAY_MS - elapsed);
    if (startupFailed || remaining === 0) {
      beginExit();
    } else {
      removeTimer = window.setTimeout(beginExit, remaining);
    }

    return () => {
      active = false;
      window.clearTimeout(removeTimer);
    };
  }, []);

  return null;
}
