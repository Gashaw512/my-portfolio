import { useEffect, useState } from "react";
import fallbackContent from "../data/fallbackContent";

const EMPTY_CONTENT = [];

export default function usePublicContent(kind) {
  const fallback = fallbackContent[kind] || EMPTY_CONTENT;
  const [items, setItems] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setItems(fallback);
    setLoading(true);
    setError("");

    fetch(`/api/content?kind=${encodeURIComponent(kind)}`, {
      cache: "no-store",
      signal: controller.signal
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || `Content request failed (${response.status}).`);
        return result;
      })
      .then((result) => {
        setItems(Array.isArray(result.items) ? result.items : []);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Portfolio content could not be refreshed.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [kind, fallback]);

  return { items, loading, error };
}
