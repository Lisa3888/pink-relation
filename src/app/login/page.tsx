import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Anmelden · Pink Relation" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { fehler } = await searchParams;
  return (
    <main className="page">
      <Link href="/" className="text-sm tracking-wide text-tanne uppercase">
        Pink Relation
      </Link>
      <h1 className="mt-4 font-display text-3xl leading-snug text-tanne">Schön, dass du da bist.</h1>
      <p className="mt-4 mb-8 leading-relaxed text-gray-700">
        Melde dich mit deiner E-Mail-Adresse an. Beim ersten Mal legen wir dabei dein Konto an.
      </p>
      {fehler === "link" && (
        <p className="mb-6 rounded-xl bg-salbei-leise px-4 py-3 text-sm" role="alert">
          Dieser Link ist abgelaufen oder wurde schon benutzt. Fordere einfach einen neuen an.
        </p>
      )}
      <LoginForm />
    </main>
  );
}
