import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/legal-page";

export const metadata: Metadata = { title: "Impressum · Pink Relation" };

export default function ImprintPage() {
  return (
    <LegalPage title="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        <Todo>Vor- und Nachname</Todo>
        <br />
        <Todo>Straße und Hausnummer</Todo>
        <br />
        <Todo>PLZ und Ort</Todo>
      </p>
      <h2>Kontakt</h2>
      <p>
        E-Mail: <Todo>E-Mail-Adresse</Todo>
      </p>
      <h2>Verantwortlich für den Inhalt</h2>
      <p>
        <Todo>Vor- und Nachname, Anschrift wie oben</Todo>
      </p>
      <h2>Hinweis</h2>
      <p>
        Pink Relation ist ein Coaching-Angebot zur Selbstreflexion. Es ersetzt keine Therapie,
        ärztliche oder psychologische Beratung.
      </p>
    </LegalPage>
  );
}
