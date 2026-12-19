import Link from "next/link";
import type { Mode } from "@/lib/constants";
import { observation, TAKEAWAYS } from "@/lib/deepening-texts";
import type { Evaluation } from "@/lib/evaluation";

const joined = (themes: string[]) =>
  themes.map((t, i) => (
    <span key={t}>
      {i > 0 && (i === themes.length - 1 ? " und " : ", ")}
      <b>{t}</b>
    </span>
  ));

/** "Dein Blick zurück": patterns by fixed rules (docs/vertiefen.md). Own perception, no verdict. */
export function EvaluationCards({ mode, answered, evaluation }: { mode: Mode; answered: number; evaluation: Evaluation }) {
  const { patterns, tooFew } = evaluation;
  const nothingRated = !patterns.length && tooFew.length > 0 && evaluation.themeCount === tooFew.length;
  return (
    <section className="mt-10">
      <h2 className="font-display font-bold text-2xl leading-snug text-tanne">Dein Blick zurück</h2>
      {nothingRated ? (
        <p className="mt-3 leading-relaxed text-gray-700">
          Für einen Blick zurück gibt es noch zu wenige Einschätzungen. Deine Antworten findest du im Verlauf.
        </p>
      ) : (
        <>
          <p className="mt-3 leading-relaxed text-gray-700">
            {mode === "self"
              ? `Du hast ${answered} Fragen beantwortet. Hier ist, wie du dich dabei erlebt hast.`
              : "Hier ist, wie du dich dabei erlebt hast. Das ist deine eigene Wahrnehmung, kein Urteil über deine*n Partner*in."}
          </p>
          {patterns.length === 0 && (
            <p className="mt-3 leading-relaxed text-gray-700">
              Es hat sich gerade kein deutliches Muster gezeigt. Auch das ist in Ordnung.
            </p>
          )}
          <ul className="mt-5 flex flex-col gap-3">
            {patterns.map((p) => {
              const [before, after] = observation(p.pattern);
              return (
                <li key={p.theme} className="rounded-2xl border border-gray-100 bg-white px-5 py-5">
                  <p className="text-base leading-relaxed text-gray-900">
                    {before}
                    <b>{p.theme}</b>
                    {after}
                  </p>
                  <p className="mt-4 text-xs font-bold text-tanne">Zum Mitnehmen</p>
                  <p className="mt-1.5 text-base leading-relaxed text-gray-700">{TAKEAWAYS[p.pattern]}</p>
                </li>
              );
            })}
          </ul>
          {tooFew.length > 0 && (
            <p className="mt-4 text-sm leading-relaxed text-gray-700">
              Zu {joined(tooFew)} gibt es noch zu wenige Antworten für einen Blick zurück.
            </p>
          )}
        </>
      )}
      <p className="mt-4 text-xs leading-relaxed text-gray-500">
        Auswertung der App nach festen Regeln, keine Beratung. Wenn dich etwas belastet, findest du Hilfe auf der{" "}
        <Link href="/hilfe" className="text-tanne underline underline-offset-4">
          Hilfeseite
        </Link>
        .
      </p>
    </section>
  );
}
