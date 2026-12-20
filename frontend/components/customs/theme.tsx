"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const NIGHT_THEME_COLOR = "#050505";
const DAY_THEME_COLOR = "#ffffff";

export function ThemeToggle({ className }: { className?: string }) {
  const [light, setLight] = useState<boolean | null>(null);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("light");
    root.classList.toggle("light", next);
    try {
      localStorage.setItem("customs-theme", next ? "light" : "dark");
    } catch {
      /* private mode */
    }
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute("content", next ? DAY_THEME_COLOR : NIGHT_THEME_COLOR));
    setLight(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light === null ? "Switch color theme" : light ? "Switch to dark mode" : "Switch to light mode"}
      title={light === null ? "Switch color theme" : light ? "Switch to dark mode" : "Switch to light mode"}
      className={cn(
        "flex size-8 items-center justify-center rounded-full border border-line bg-paper2 text-inksoft transition-colors duration-200",
        "hover:border-ink/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        className
      )}
    >
      <svg
        aria-hidden
        className="icon-sun size-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
      <svg
        aria-hidden
        className="icon-moon size-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    </button>
  );
}

export function SystemThemeAsk() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("customs-theme")) return;
      if (localStorage.getItem("customs-theme-ask") === "done") return;
      if (!window.matchMedia("(prefers-color-scheme: dark)").matches) return;
    } catch {
      return;
    }
    const t = setTimeout(() => setShow(true), 400);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  const settle = (dark: boolean) => {
    const root = document.documentElement;
    root.classList.toggle("light", !dark);
    try {
      localStorage.setItem("customs-theme", dark ? "dark" : "light");
      localStorage.setItem("customs-theme-ask", "done");
    } catch {
      /* ignore */
    }
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute("content", dark ? NIGHT_THEME_COLOR : DAY_THEME_COLOR));
    setShow(false);
  };

  return (
    <div className="animate-rise fixed bottom-20 left-5 z-50 max-w-[250px] rounded-[4px] border border-line bg-card px-3.5 py-3">
      <p className="text-[12px] leading-snug text-ink">
        Your device is set to dark mode. Switch the desk to dark?
      </p>
      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => settle(true)}
          className="rounded-[3px] bg-ink px-2.5 py-1 text-[11px] font-medium text-paper transition-opacity hover:opacity-85"
        >
          Use dark
        </button>
        <button
          type="button"
          onClick={() => settle(false)}
          className="rounded-[3px] border border-line2 px-2.5 py-1 text-[11px] text-inksoft transition-colors hover:text-ink"
        >
          Stay light
        </button>
      </div>
    </div>
  );
}
