"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/heute", label: "Heute" },
  { href: "/verlauf", label: "Verlauf" },
  { href: "/einstellungen", label: "Einstellungen" },
  { href: "/anleitung", label: "Anleitung" },
];

// Bottom navigation (docs/design.md): tanne bar, four labelled entries of equal width.
// Inactive entries in creme; the active one sits on a light salbei-leise pill (shape, not colour alone). The body reserves
// space for the bar via data-bottom-nav (see the root layout).
// Render it after the page content, never inside another element that could affect its position. It has its own
// layer (transform-gpu, will-change) so that it stays put while scrolling on the iPhone (milestone K2).
export function MainNav() {
  const pathname = usePathname();
  // Optimistic highlight: the tapped entry turns active on release (click), not only after the page has loaded.
  // Not on pointerdown: a swipe or cancelled touch would leave the pill on an entry that never opened.
  // The tap only counts while the path is still the one it started from; once the route changes, the real path wins.
  const [tap, setTap] = useState<{ href: string; from: string } | null>(null);
  const current = tap && tap.from === pathname ? tap.href : pathname;
  return (
    <nav
      aria-label="Hauptnavigation"
      data-bottom-nav
      className="fixed inset-x-0 bottom-0 z-10 transform-gpu will-change-transform bg-tanne pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex w-full max-w-md gap-1 px-2">
        {NAV.map((n) => {
          const active = current === n.href || current.startsWith(`${n.href}/`);
          return (
            <li key={n.href} className="flex-1">
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                prefetch
                onClick={(e) => {
                  // Opening in a new tab or window leaves this page where it is.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  setTap({ href: n.href, from: pathname });
                }}
                className="group flex min-h-14 touch-manipulation select-none items-center justify-center text-[13px] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:outline-creme"
              >
                <span
                  className={`rounded-full px-3 py-2 transition-[background-color,transform] duration-100 group-active:scale-95 ${
                    active ? "bg-salbei-leise font-bold text-tanne" : "text-creme group-active:bg-white/15 [@media(hover:hover)]:group-hover:underline"
                  }`}
                >
                  {n.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
