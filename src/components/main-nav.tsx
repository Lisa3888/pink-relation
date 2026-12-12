"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/heute", label: "Heute" },
  { href: "/verlauf", label: "Verlauf" },
  { href: "/einstellungen", label: "Einstellungen" },
  { href: "/anleitung", label: "Anleitung" },
];

// Bottom navigation (docs/design.md): white bar, four labelled entries of equal width.
// Active entry: tanne, semibold, underlined in salbei (not colour alone). The body reserves
// space for the bar via data-bottom-nav (see the root layout).
export function MainNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Hauptnavigation"
      data-bottom-nav
      className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex w-full max-w-md">
        {NAV.map((n) => {
          const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
          return (
            <li key={n.href} className="flex-1">
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 items-center justify-center px-1 text-xs underline-offset-8 ${
                  active
                    ? "font-semibold text-tanne underline decoration-salbei decoration-2"
                    : "text-gray-500 hover:text-tanne"
                }`}
              >
                {n.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
