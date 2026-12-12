"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/heute", label: "Heute" },
  { href: "/verlauf", label: "Verlauf" },
  { href: "/einstellungen", label: "Einstellungen" },
  { href: "/anleitung", label: "Anleitung" },
];

// Bottom navigation (docs/design.md): tanne bar, four labelled entries of equal width.
// Inactive entries in creme; the active one sits on a light salbei-leise pill (shape, not colour alone). The body reserves
// space for the bar via data-bottom-nav (see the root layout).
export function MainNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Hauptnavigation"
      data-bottom-nav
      className="fixed inset-x-0 bottom-0 z-10 bg-tanne pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex w-full max-w-md gap-1 px-2">
        {NAV.map((n) => {
          const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
          return (
            <li key={n.href} className="flex-1">
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className="group flex min-h-14 items-center justify-center text-xs focus-visible:outline-creme"
              >
                <span
                  className={`rounded-full px-3 py-2 ${
                    active ? "bg-salbei-leise font-semibold text-tanne" : "text-creme group-hover:underline"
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
