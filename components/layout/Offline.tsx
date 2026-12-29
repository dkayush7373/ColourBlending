"use client";
import { useEffect, useState } from "react";
import { t } from "../../lib/i18n/en";

function prepare() {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator))
    return;
  const runtime = document.querySelector<HTMLScriptElement>(
    'script[src*="/chunks/webpack-"]',
  );
  const build = runtime?.src.split("/").pop() ?? "1";
  void navigator.serviceWorker
    .register("/sw.js?build=" + encodeURIComponent(build), {
      updateViaCache: "none",
    })
    .catch(() => {
      // A private browsing policy can disable workers. Online play stays available.
    });
}
export function Offline() {
  const [failed, fail] = useState(false);
  const [offline, set] = useState(false);
  useEffect(() => {
    const refresh = () => set(!navigator.onLine);
    const error = () => fail(true);
    addEventListener("hueforge-storage-error", error);
    refresh();
    addEventListener("online", refresh);
    addEventListener("offline", refresh);
    if (document.readyState === "complete") prepare();
    else addEventListener("load", prepare, { once: true });
    return () => {
      removeEventListener("hueforge-storage-error", error);
      removeEventListener("online", refresh);
      removeEventListener("offline", refresh);
      removeEventListener("load", prepare);
    };
  }, []);
  return offline || failed ? (
    <aside
      className="rounded-xl bg-accent-soft p-2 text-center text-xs font-semibold"
      role="status"
    >
      {failed ? t.noStorage : t.offline}
    </aside>
  ) : null;
}
