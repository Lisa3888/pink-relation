import Link from "next/link";

// Shown on every page so the help page is always one tap away.
export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-md px-6 pt-6 pb-8 text-sm">
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-rose/30 pt-4 text-muted">
        <Link href="/hilfe" className="font-medium text-berry hover:underline">
          Hilfe in schweren Momenten
        </Link>
        <Link href="/impressum" className="hover:text-berry">
          Impressum
        </Link>
        <Link href="/datenschutz" className="hover:text-berry">
          Datenschutz
        </Link>
      </div>
    </footer>
  );
}
