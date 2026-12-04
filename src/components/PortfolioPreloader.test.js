import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import PortfolioPreloader from "./PortfolioPreloader";

const originalMatchMedia = window.matchMedia;

function mountPreloader({ includeImage = true, complete = false, reducedMotion = false } = {}) {
  const image = includeImage ? '<img alt="" />' : "";
  document.body.innerHTML = `
    <div id="portfolio-preloader" class="portfolio-preloader"></div>
    ${includeImage ? `<section class="hero-section"><div class="portrait-stamp">${image}</div></section>` : ""}
  `;
  document.documentElement.className = "portfolio-is-loading";
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: jest.fn(() => ({ matches: reducedMotion }))
  });

  const portrait = document.querySelector(".portrait-stamp img");
  if (portrait) Object.defineProperty(portrait, "complete", { configurable: true, value: complete });
  render(<PortfolioPreloader />);
}

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  document.documentElement.className = "";
  if (originalMatchMedia) {
    Object.defineProperty(window, "matchMedia", { configurable: true, value: originalMatchMedia });
  } else {
    delete window.matchMedia;
  }
  jest.useRealTimers();
});

test("reveals app content without waiting for a slow portrait request", () => {
  mountPreloader();

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(document.getElementById("portfolio-preloader")).toHaveClass("is-exiting");
});

test("reveals app content even if the portrait request failed", () => {
  mountPreloader({ complete: true });
  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(document.getElementById("portfolio-preloader")).toHaveClass("is-exiting");
});

test("works on routes that do not contain a portrait", () => {
  mountPreloader({ includeImage: false });

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(document.getElementById("portfolio-preloader")).toHaveClass("is-exiting");
});

test("removes the overlay after its reveal transition", () => {
  jest.useFakeTimers();
  mountPreloader();

  act(() => jest.advanceTimersByTime(240));
  expect(document.getElementById("portfolio-preloader")).toBeNull();
});

test("finishes an active entrance before starting the exit", async () => {
  let finishEntrance;
  const entrance = {
    animationName: "preloader-appear",
    playState: "running",
    currentTime: 200,
    effect: { getTiming: () => ({ delay: 180 }) },
    finished: new Promise((resolve) => { finishEntrance = resolve; })
  };
  document.body.innerHTML = '<div id="portfolio-preloader" class="portfolio-preloader"></div>';
  document.documentElement.className = "portfolio-is-loading";
  const loader = document.getElementById("portfolio-preloader");
  loader.style.visibility = "hidden";
  loader.getAnimations = jest.fn(() => [entrance]);

  render(<PortfolioPreloader />);
  expect(loader).not.toHaveClass("is-exiting");

  await act(async () => {
    finishEntrance();
    await entrance.finished;
  });
  expect(loader).toHaveClass("is-exiting");
});

test("skips the delayed entrance when the app is ready before it begins", () => {
  const entrance = {
    animationName: "preloader-appear",
    playState: "running",
    currentTime: 90,
    effect: { getTiming: () => ({ delay: 180 }) }
  };
  document.body.innerHTML = '<div id="portfolio-preloader" class="portfolio-preloader"></div>';
  document.documentElement.className = "portfolio-is-loading";
  const loader = document.getElementById("portfolio-preloader");
  loader.style.visibility = "hidden";
  loader.getAnimations = jest.fn(() => [entrance]);

  render(<PortfolioPreloader />);

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(loader).not.toBeInTheDocument();
});

test("skips a loader that has not entered before a fast app mount", () => {
  document.body.innerHTML = '<div id="portfolio-preloader" class="portfolio-preloader"></div>';
  document.documentElement.className = "portfolio-is-loading";
  const loader = document.getElementById("portfolio-preloader");
  loader.style.visibility = "hidden";

  render(<PortfolioPreloader />);

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(loader).not.toBeInTheDocument();
});

test("skips animation when reduced motion is preferred", () => {
  mountPreloader({ reducedMotion: true });

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(document.getElementById("portfolio-preloader")).toBeNull();
});

test("recovers from the startup error state when the app mounts late", () => {
  document.body.innerHTML = `
    <div id="portfolio-preloader" class="portfolio-preloader is-error">
      <div class="preloader-status">STARTUP INTERRUPTED</div>
      <div id="portfolio-load-error" role="alert">The portfolio could not start.</div>
    </div>
  `;
  document.documentElement.className = "portfolio-is-loading";

  render(<PortfolioPreloader />);

  const loader = document.getElementById("portfolio-preloader");
  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(loader).not.toHaveClass("is-error");
  expect(loader).toHaveClass("is-exiting");
  expect(loader).toHaveAttribute("aria-busy", "false");
  expect(document.getElementById("portfolio-load-error")).toHaveAttribute("hidden");
  expect(loader.querySelector(".preloader-status")).toHaveTextContent("LOADING DIGITAL EXPERIENCE");
});
