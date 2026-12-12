"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/heute", label: "Heute" },
  { href: "/verlauf", label: "Verlauf" },
  { href: "/einstellungen", label: "Einstellungen" },
  { href: "/anleitung", label: "Anleitung" },
];

// Active entry: tanne, semibold and underlined (not colour alone; salbei text is too weak on creme).
export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Hauptnavigation" className="mt-1 flex flex-wrap gap-x-4 text-sm">
      {NAV.map((n) => {
        const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center underline-offset-8 ${
              active
                ? "font-semibold text-tanne underline decoration-salbei decoration-2"
                : "text-gray-700 hover:text-tanne"
            }`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
