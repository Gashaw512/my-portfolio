import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { useLocation } from "react-router-dom";

const PUBLIC_PATHS = new Set([
  "/",
  "/about",
  "/project",
  "/experience",
  "/skills",
  "/education",
  "/certifications",
  "/publications",
  "/achievements",
  "/resume",
  "/contact"
]);

function getAnalyticsRoute(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (PUBLIC_PATHS.has(path)) return path;
  if (/^\/project\/[^/]+$/.test(path)) return "/project/:slug";
  return null;
}

export function sanitizeAnalyticsEvent(event) {
  const url = new URL(event.url, window.location.origin);
  if (url.origin !== window.location.origin) return null;

  const route = getAnalyticsRoute(url.pathname);
  if (!route) return null;

  url.pathname = route;
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

export default function VisitorAnalytics() {
  const { pathname } = useLocation();
  const [hasVisitedPublicPage, setHasVisitedPublicPage] = useState(false);
  const route = getAnalyticsRoute(pathname);

  useEffect(() => {
    if (route) setHasVisitedPublicPage(true);
  }, [pathname, route]);

  if (process.env.NODE_ENV === "development" || !hasVisitedPublicPage) return null;

  return (
    <Analytics
      route={route}
      path={route ? pathname : null}
      beforeSend={sanitizeAnalyticsEvent}
    />
  );
}
