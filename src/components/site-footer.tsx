import Link from "next/link";

// Shown on every page so the help page is always one tap away.
export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-md px-6 pt-6 pb-8 text-sm">
      <div className="flex flex-wrap gap-x-5 border-t border-gray-100 pt-2 text-gray-700">
        <Link href="/hilfe" className="inline-flex min-h-11 items-center font-medium text-tanne hover:underline">
          Hilfe in schweren Momenten
        </Link>
        <Link href="/anleitung" className="inline-flex min-h-11 items-center hover:text-tanne">
          Anleitung
        </Link>
        <Link href="/impressum" className="inline-flex min-h-11 items-center hover:text-tanne">
          Impressum
        </Link>
        <Link href="/datenschutz" className="inline-flex min-h-11 items-center hover:text-tanne">
          Datenschutz
        </Link>
      </div>
    </footer>
  );
}
