import { useEffect } from "react";

const REVEAL_SELECTOR = "[data-reveal]";

export default function ScrollReveal() {
  useEffect(() => {
    const root = document.getElementById("root");
    const reducedMotion = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!root || reducedMotion || typeof window.IntersectionObserver !== "function") return undefined;

    const observed = new WeakSet();
    const observer = new window.IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

    const observe = (node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches(REVEAL_SELECTOR)) attach(node);
      node.querySelectorAll(REVEAL_SELECTOR).forEach(attach);
    };

    const attach = (element) => {
      if (observed.has(element)) return;
      observed.add(element);
      element.classList.add("reveal-pending");
      observer.observe(element);
    };

    observe(root);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observe));
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
