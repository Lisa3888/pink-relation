import Link from "next/link";
import { signOut } from "@/app/auth/actions";

const NAV = [
  { href: "/heute", label: "Heute" },
  { href: "/verlauf", label: "Verlauf" },
  { href: "/einstellungen", label: "Einstellungen" },
];

export function AppHeader() {
  return (
    <header className="mx-auto w-full max-w-md px-6 pt-6">
      <div className="flex items-center justify-between">
        <Link href="/heute" className="text-sm tracking-wide text-tanne uppercase">
          Pink Relation
        </Link>
        <form action={signOut}>
          <button type="submit" className="btn-quiet pr-0">
            Abmelden
          </button>
        </form>
      </div>
      <nav aria-label="Hauptnavigation" className="mt-3 flex gap-5 text-sm">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="text-gray-700 hover:text-tanne">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
