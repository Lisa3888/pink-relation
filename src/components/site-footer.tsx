import Link from "next/link";

// Shown on every page so the help page is always one tap away.
export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-md px-6 pt-6 pb-8 text-sm">
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-gray-100 pt-4 text-gray-700">
        <Link href="/hilfe" className="font-medium text-tanne hover:underline">
          Hilfe in schweren Momenten
        </Link>
        <Link href="/impressum" className="hover:text-tanne">
          Impressum
        </Link>
        <Link href="/datenschutz" className="hover:text-tanne">
          Datenschutz
        </Link>
      </div>
    </footer>
  );
}
