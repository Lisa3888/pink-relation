import Link from "next/link";
import { getUserId } from "@/lib/auth";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { geloescht } = await searchParams;
  const signedIn = !!(await getUserId());
  return (
    <main className="page justify-center">
      {geloescht && (
        <p className="mb-8 rounded-xl bg-salbei-leise px-4 py-3 text-sm" role="status">
          Dein Konto und alle deine Daten wurden gelöscht. Alles Gute für dich.
        </p>
      )}
      <p className="text-sm tracking-wide text-tanne uppercase">Pink Relation</p>
      <h1 className="mt-4 font-display text-3xl leading-snug text-tanne">
        Fünf ruhige Minuten für ein gutes Gespräch.
      </h1>
      <p className="mt-6 text-base leading-relaxed text-gray-700">
        Jeden Tag eine Frage, die dich auf ein Gespräch vorbereitet, mit dir selbst oder mit
        deiner*m Partner*in. Das Gespräch selbst findet ganz bei euch statt.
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
