import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import PortfolioPreloader from "./PortfolioPreloader";

const originalMatchMedia = window.matchMedia;

function mountPreloader({
  includeImage = true,
  complete = false,
  reducedMotion = false,
  startedAt = -100000
} = {}) {
  const image = includeImage ? '<img alt="" />' : "";
  document.body.innerHTML = `
    <div id="portfolio-preloader" class="portfolio-preloader" data-started-at="${startedAt}"></div>
    ${includeImage ? `<section class="hero-section"><div class="portrait-stamp">${image}</div></section>` : ""}
  `;
  document.documentElement.className = "portfolio-is-loading";
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: jest.fn(() => ({ matches: reducedMotion }))
  });

  const portrait = document.querySelector(".portrait-stamp img");
  if (portrait) Object.defineProperty(portrait, "complete", { configurable: true, value: complete });
  return render(<PortfolioPreloader />);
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

test("marks the app ready when static preloader markup is missing", () => {
  document.body.innerHTML = "";
  document.documentElement.className = "portfolio-is-loading";

  render(<PortfolioPreloader />);

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
});

test("removes the overlay after its reveal transition", () => {
  jest.useFakeTimers();
  mountPreloader();

  act(() => jest.advanceTimersByTime(300));
  expect(document.getElementById("portfolio-preloader")).toBeNull();
});

test("clears the exit timer when the component unmounts", () => {
  jest.useFakeTimers();
  const { unmount } = mountPreloader();
  const loader = document.getElementById("portfolio-preloader");
  const remove = jest.spyOn(loader, "remove");

  unmount();
  act(() => jest.advanceTimersByTime(300));

  expect(remove).not.toHaveBeenCalled();
});

test("keeps the loader visible for the minimum duration on a fast startup", () => {
  jest.useFakeTimers();
  const startedAt = window.performance.now();
  mountPreloader({ startedAt });
  const loader = document.getElementById("portfolio-preloader");

  expect(loader).not.toHaveClass("is-exiting");
  act(() => jest.advanceTimersByTime(899));
  expect(loader).not.toHaveClass("is-exiting");

  act(() => jest.advanceTimersByTime(1));
  expect(loader).toHaveClass("is-exiting");

  act(() => jest.advanceTimersByTime(300));
  expect(document.getElementById("portfolio-preloader")).toBeNull();
});

test("waits only for the remaining minimum time after a slower startup", () => {
  jest.useFakeTimers();
  const startedAt = window.performance.now() - 600;
  mountPreloader({ startedAt });
  const loader = document.getElementById("portfolio-preloader");

  act(() => jest.advanceTimersByTime(299));
  expect(loader).not.toHaveClass("is-exiting");

  act(() => jest.advanceTimersByTime(1));
  expect(loader).toHaveClass("is-exiting");
});

test("does not add the minimum wait when app startup already took longer", () => {
  jest.useFakeTimers();
  const startedAt = window.performance.now() - 1000;
  mountPreloader({ startedAt });

  expect(document.getElementById("portfolio-preloader")).toHaveClass("is-exiting");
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
