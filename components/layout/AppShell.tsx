"use client";
import { Offline } from "./Offline";
import { activate, adjust, sound } from "../../lib/audio/synth";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { stores, useSettings } from "../../store/game";
import { broken } from "../../lib/storage/persist";
import { Toast } from "../ui/Toast";
import { Skeleton } from "../ui/Skeleton";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { t } from "../../lib/i18n/en";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";

const themes = { system: Monitor, light: Sun, dark: Moon };
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";
  const [initialPath] = useState(path);
  const { theme, reduced, preview } = useSettings((s) => s.data);
  const [ready, setReady] = useState(false),
    [message, notify] = useState("");
  useEffect(() => {
    const tap = (e: Event) => {
      activate();
      if ((e.target as Element).closest("button,a")) sound("tap");
    };
    document.addEventListener("pointerdown", tap);
    document.addEventListener("keydown", tap);
    const unsubscribe = useSettings.subscribe(adjust);
    for (const store of stores) void store.persist.rehydrate();
    setReady(true);
    if (broken.size) {
      notify(t.resetKey + " " + Array.from(broken).join(", "));
      for (const store of stores)
        if (broken.has(store.persist.getOptions().name!))
          store.getState().reset();
      broken.clear();
    }
    const timer = setTimeout(() => notify(""), 5000);
    return () => {
      clearTimeout(timer);
      unsubscribe();
      document.removeEventListener("pointerdown", tap);
      document.removeEventListener("keydown", tap);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.motion = reduced ? "reduce" : "auto";
  }, [theme, reduced]);
  const [open, setOpen] = useState(false);
  return (
    <ErrorBoundary>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          {Object.entries({
            protan:
              "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0",
            deutan:
              "0.367 0.861 -0.228 0 0 0.28 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0",
            tritan:
              "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0",
          }).map(([id, values]) => (
            <filter key={id} id={id}>
              <feColorMatrix type="matrix" values={values} />
            </filter>
          ))}
        </defs>
      </svg>
      <div
        data-navigating={path !== initialPath}
        style={{
          filter: preview === "off" ? undefined : "url(#" + preview + ")",
        }}
        className={
          "safe-page relative mx-auto flex min-h-svh max-w-md flex-col " +
          (path === "/play" ? "play-shell" : "")
        }
      >
        <Offline />
        {path === "/" ? (
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-h2 font-black tracking-tighter">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                aria-hidden="true"
              >
                <g transform="rotate(30 16 16)">
                  <rect
                    x="3"
                    y="7"
                    width="8"
                    height="22"
                    rx="4"
                    fill="currentColor"
                    className="text-accent"
                  />
                  <rect
                    x="12"
                    y="1"
                    width="8"
                    height="30"
                    rx="4"
                    fill="#E6199B"
                  />
                  <rect
                    x="21"
                    y="3"
                    width="8"
                    height="22"
                    rx="4"
                    fill="#2447C2"
                  />
                </g>
              </svg>
              {t.appName}
            </div>
            <Button
              tone="secondary"
              aria-label={t.theme}
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              <Icon icon={themes[theme]} />
            </Button>
          </header>
        ) : path === "/play" ? null : (
          <header className="mb-5 flex items-center justify-between">
            <Link
              href="/"
              aria-label={t.home}
              className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"
            >
              <ArrowLeft />
            </Link>
            <Link className="nav-pill font-black tracking-tight" href="/">
              {t.appName}
            </Link>
          </header>
        )}
        {ready || path === "/" || path === "/play" ? (
          children
        ) : (
          <Skeleton className="h-64" />
        )}
        <Toast message={message} />
        {open && (
          <Modal title={t.theme} onClose={() => setOpen(false)}>
            <div className="grid gap-2">
              {(["system", "light", "dark"] as const).map((option) => (
                <Chip
                  key={option}
                  selected={option === theme}
                  onClick={() => {
                    document.documentElement.dataset.theme = option;
                    useSettings.getState().update({ theme: option });
                  }}
                >
                  <Icon icon={themes[option]} size={16} />
                  {t.themes[option]}
                </Chip>
              ))}
            </div>
          </Modal>
        )}
      </div>
    </ErrorBoundary>
  );
}
