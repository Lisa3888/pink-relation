import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { BrandInline } from "./brand";

const NAV = [
  { href: "/heute", label: "Heute" },
  { href: "/verlauf", label: "Verlauf" },
  { href: "/einstellungen", label: "Einstellungen" },
  { href: "/anleitung", label: "Anleitung" },
];

export function AppHeader() {
  return (
    <header className="mx-auto w-full max-w-md px-6 pt-6">
      <div className="flex items-center justify-between">
        <BrandInline href="/heute" />
        <form action={signOut}>
          <button type="submit" className="btn-quiet pr-0">
            Abmelden
          </button>
        </form>
      </div>
      <nav aria-label="Hauptnavigation" className="mt-1 flex flex-wrap gap-x-4 text-sm">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="inline-flex min-h-11 items-center text-gray-700 hover:text-tanne">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
