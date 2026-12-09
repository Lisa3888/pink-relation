import Link from "next/link";
import { getUserId } from "@/lib/auth";

export default async function Home() {
  const signedIn = !!(await getUserId());
  return (
    <main className="page justify-center">
      <p className="text-sm tracking-wide text-rose uppercase">Pink Relation</p>
      <h1 className="mt-4 font-serif text-3xl leading-snug text-berry">
        Fünf ruhige Minuten für ein gutes Gespräch.
      </h1>
      <p className="mt-6 text-base leading-relaxed text-muted">
        Jeden Tag eine Frage, die dich auf ein Gespräch vorbereitet, mit dir selbst oder mit
        deinem Partner. Das Gespräch selbst findet ganz bei euch statt.
      </p>
      <div className="mt-10">
        {signedIn ? (
          <Link href="/heute" className="btn-primary w-full">
            Zur Frage des Tages
          </Link>
        ) : (
          <Link href="/login" className="btn-primary w-full">
            Anmelden oder Konto anlegen
          </Link>
        )}
      </div>
    </main>
  );
}
