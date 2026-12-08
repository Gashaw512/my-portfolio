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

export function getAnalyticsRoute(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\\/+$/, "") : pathname;

  if (PUBLIC_PATHS.has(path)) return path;
  if (/^\\/project\\/[^/]+$/.test(path)) return "/project/:slug";
  return null;
}

export default function VisitorAnalytics() {
  const { pathname } = useLocation();
  const [hasVisitedPublicPage, setHasVisitedPublicPage] = useState(false);
  const route = getAnalyticsRoute(pathname);

  useEffect(() => {
    if (route) setHasVisitedPublicPage(true);
  }, [route]);

  if (process.env.NODE_ENV === "development" || !hasVisitedPublicPage) return null;

  // Send only the allow-listed, normalized route as both values. This prevents
  // dynamic project slugs, query strings, and fragments from entering analytics.
  // A null route also suppresses tracking while an admin/unknown page is open.
  return <Analytics route={route} path={route} />;
}
