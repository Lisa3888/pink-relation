import type { Metadata } from "next";
import { Brand } from "@/components/brand";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Anmelden · Pink Relation" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { fehler } = await searchParams;
  return (
    <main className="page">
      <div className="mt-6 mb-10 flex justify-center">
        <Brand />
      </div>
      <h1 className="font-display text-3xl leading-snug text-tanne">Schön, dass du da bist.</h1>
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
