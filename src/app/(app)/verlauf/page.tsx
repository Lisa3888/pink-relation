import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Verlauf · Pink Relation" };

type Row = {
  id: string;
  status: "open" | "answered" | "skipped";
  shown_at: string;
  answered_at: string | null;
  questions: { text: string } | null;
  reflections: Reflection | Reflection[] | null;
};

type Reflection = { note: string | null; result: string | null };

// PostgREST returns a one-to-one embed as an object, older setups as an array.
const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

const STATUS_LABEL = { open: "Offen", answered: "Beantwortet", skipped: "Übersprungen" } as const;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("de-DE", {
    timeZone: "Europe/Berlin",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default async function HistoryPage() {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("user_questions")
    .select("id, status, shown_at, answered_at, questions(text), reflections(note, result)")
    .eq("user_id", userId)
    .order("shown_at", { ascending: false });

  const rows = (data ?? []) as unknown as Row[];

  return (
    <main className="page">
      <h1 className="font-display text-3xl leading-snug text-tanne">Dein Verlauf</h1>
      <p className="mt-3 text-sm text-gray-700">Alle bisherigen Fragen mit deinen Gedanken. Nur für dich.</p>

      {error && (
        <p className="mt-8 text-sm text-tanne" role="alert">
          Dein Verlauf konnte gerade nicht geladen werden.
        </p>
      )}
      {!error && rows.length === 0 && (
        <p className="mt-8 leading-relaxed text-gray-700">Hier erscheinen deine Fragen, sobald du die erste beantwortet hast.</p>
      )}

      <ul className="mt-8 flex flex-col gap-3">
        {rows.map((r) => {
          const refl = one(r.reflections);
          return (
            <li key={r.id}>
              <details className="group rounded-2xl border border-gray-100 bg-white px-5 py-4">
                <summary className="cursor-pointer list-none">
                  <span className="block text-xs text-gray-500">
                    {formatDate(r.answered_at ?? r.shown_at)} · {STATUS_LABEL[r.status]}
                  </span>
                  <span className="mt-1 block font-display text-lg leading-snug text-tanne">
                    {r.questions?.text}
                  </span>
                </summary>
                <div className="mt-4 space-y-4 text-sm leading-relaxed">
                  <div>
                    <p className="font-medium">Deine Gedanken</p>
                    <p className="mt-1 whitespace-pre-wrap text-gray-700">{refl?.note || "Keine Notiz."}</p>
                  </div>
                  <div>
                    <p className="font-medium">Dein Ergebnis</p>
                    <p className="mt-1 whitespace-pre-wrap text-gray-700">{refl?.result || "Kein Ergebnis."}</p>
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
