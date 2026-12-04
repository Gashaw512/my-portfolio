import { useEffect } from "react";

const EXIT_DURATION_MS = 240;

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
    const isVisible = window.getComputedStyle(loader).visibility !== "hidden";
    const entrance = typeof loader.getAnimations === "function"
      ? loader.getAnimations().find((animation) => animation.animationName === "preloader-appear")
      : null;
    const entranceDelay = entrance && entrance.effect
      ? entrance.effect.getTiming().delay
      : 0;
    const entranceHasStarted = entrance
      && entrance.playState === "running"
      && entrance.currentTime >= entranceDelay;

    if (startupFailed) {
      beginExit();
    } else if (entrance && entrance.playState === "running" && !entranceHasStarted) {
      loader.remove();
    } else if (entrance && entrance.playState === "running") {
      entrance.finished.then(beginExit, beginExit);
    } else if (!isVisible) {
      loader.remove();
    } else {
      beginExit();
    }

    return () => {
      active = false;
      window.clearTimeout(removeTimer);
    };
  }, []);

  return null;
}
