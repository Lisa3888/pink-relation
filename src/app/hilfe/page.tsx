import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Hilfe in schweren Momenten · Pink Relation" };

type Offer = { name: string; phone?: string; tel?: string; text: string; url?: string };

const URGENT: Offer[] = [
  { name: "Notruf", phone: "112", tel: "112", text: "Bei akuter Gefahr für dich oder andere, rund um die Uhr." },
  { name: "Polizei", phone: "110", tel: "110", text: "Wenn du bedroht wirst oder Gewalt erlebst." },
];

const OFFERS: Offer[] = [
  {
    name: "Telefonseelsorge",
    phone: "0800 111 0 111 · 0800 111 0 222 · 116 123",
    tel: "08001110111",
    text: "Anonym, kostenfrei und rund um die Uhr. Auch per Chat und E-Mail.",
    url: "https://www.telefonseelsorge.de",
  },
  {
    name: "Hilfetelefon Gewalt gegen Frauen",
    phone: "116 016",
    tel: "116016",
    text: "Rund um die Uhr, anonym, in vielen Sprachen. Auch für Angehörige.",
    url: "https://www.hilfetelefon.de",
  },
  {
    name: "Hilfetelefon Gewalt an Männern",
    phone: "0800 123 99 00",
    tel: "08001239900",
    text: "Beratung für Männer, die Gewalt erleben.",
    url: "https://www.maennerhilfetelefon.de",
  },
  {
    name: "Ärztlicher Bereitschaftsdienst",
    phone: "116 117",
    tel: "116117",
    text: "Wenn es dir gesundheitlich schlecht geht und deine Praxis geschlossen ist.",
  },
  {
    name: "Ehe-, Familien- und Lebensberatung",
    text: "Beratungsstellen in deiner Nähe findest du im Beratungsführer der DAJEB.",
    url: "https://www.dajeb.de/beratungsfuehrer-online/",
  },
];

function OfferCard({ o }: { o: Offer }) {
  return (
    <li className="rounded-2xl border border-gray-100 bg-white px-5 py-4">
      <p className="font-bold">{o.name}</p>
      {o.phone && (
        <a href={`tel:${o.tel}`} className="mt-1 block font-display font-bold text-xl text-tanne">
          {o.phone}
        </a>
      )}
      <p className="mt-1 text-sm leading-relaxed text-gray-700">{o.text}</p>
      {o.url && (
        <a href={o.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-tanne underline underline-offset-4">
          {o.url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
        </a>
      )}
    </li>
  );
}

export default function HelpPage() {
  return (
    <main className="page">
      <Link href="/" className="text-sm tracking-wide text-tanne uppercase">
        Pink Relation
      </Link>
      <h1 className="mt-4 font-display font-bold text-3xl leading-snug text-tanne">Du musst das nicht allein tragen.</h1>
      <p className="mt-4 leading-relaxed text-gray-700">
        Pink Relation ist ein Coaching-Angebot und keine Therapie. Wenn dich ein Thema sehr
        belastet, du dich bedroht fühlst oder nicht mehr weiterweißt, sprich bitte mit Menschen,
        die dafür ausgebildet sind.
      </p>

      <h2 className="mt-10 font-bold">Sofort Hilfe</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {URGENT.map((o) => (
          <OfferCard key={o.name} o={o} />
        ))}
      </ul>

      <h2 className="mt-10 font-bold">Zuhören und Beratung</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {OFFERS.map((o) => (
          <OfferCard key={o.name} o={o} />
        ))}
      </ul>
    </main>
  );
}
