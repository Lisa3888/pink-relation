import { formatChange, KIND_LABEL, NOT_A_DIAGNOSIS, SCS_SOURCE, scsTotal, STATEMENTS } from "@/lib/assessment";
import type { StoredAssessment } from "@/lib/assessment-server";

const ORDER = { start: 0, midpoint: 1, end: 2 } as const;
const num = (v: number) => (Math.round(v * 10) / 10).toLocaleString("de-DE");

/** Own measurements side by side, change against the first one. No norms, no evaluation. */
export function AssessmentSummary({ assessments }: { assessments: StoredAssessment[] }) {
  const list = [...assessments].sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
  if (!list.length) return null;
  const first = list[0];
  const later = list.slice(1);

  const rows = [
    ...STATEMENTS.map((s) => ({ label: s.text, values: list.map((a) => a.answers.statements[s.theme]) })),
    { label: "Selbstmitgefühl (Kurzform der Self-Compassion Scale, Gesamtwert)", values: list.map((a) => scsTotal(a.answers.scs)) },
  ];

  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl leading-snug text-tanne">Deine Selbsteinschätzung</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">
        Werte von 1 bis 5{later.length ? `, und wie sie sich gegenüber deinem ${KIND_LABEL[first.kind]} verändert haben` : ""}.{" "}
        {NOT_A_DIAGNOSIS}
      </p>
      <ul className="mt-5 flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.label} className="rounded-2xl border border-gray-100 bg-white px-5 py-4">
            <p className="text-sm leading-snug">{r.label}</p>
            <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-700">
              {list.map((a, i) => (
                <div key={a.kind} className="flex gap-1">
                  <dt>{KIND_LABEL[a.kind]}:</dt>
                  <dd className="font-medium text-tanne">
                    {num(r.values[i])}
                    {i > 0 && <span className="font-normal text-gray-500"> ({formatChange(r.values[0], r.values[i])})</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-gray-500">{SCS_SOURCE}</p>
    </section>
  );
}

/** Clarity (1-5) per theme in the order the questions came. */
export function ClarityByTheme({ themes }: { themes: { theme: string; values: number[] }[] }) {
  if (!themes.length) return null;
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl leading-snug text-tanne">Klarheit pro Thema</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">
        Wie klar dir das Thema nach jeder Frage war, von 1 bis 5, in der Reihenfolge deiner Fragen.
      </p>
      <ul className="mt-5 flex flex-col gap-2">
        {themes.map((t) => (
          <li key={t.theme} className="flex items-baseline justify-between gap-4 rounded-2xl border border-gray-100 bg-white px-5 py-3 text-sm">
            <span>{t.theme}</span>
            <span className="font-medium text-tanne">{t.values.join(" → ")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
