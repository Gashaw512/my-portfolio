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

test("skips animation when reduced motion is preferred", () => {
  mountPreloader({ reducedMotion: true });

  expect(document.documentElement).toHaveClass("portfolio-is-ready");
  expect(document.getElementById("portfolio-preloader")).toBeNull();
});
