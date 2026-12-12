import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page justify-center">
      <h1 className="font-display font-bold text-3xl leading-snug text-tanne">Diese Seite gibt es nicht.</h1>
      <p className="mt-4 leading-relaxed text-gray-700">
        Vielleicht ist der Link nicht mehr aktuell.
      </p>
      <Link href="/" className="btn-primary mt-8">
        Zur Startseite
      </Link>
      <Link href="/hilfe" className="btn-quiet mt-2">
        Hilfe in schweren Momenten
      </Link>
    </main>
  );
}
