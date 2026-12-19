"use client";

import { useState, useTransition } from "react";
import { Hinweis } from "@/components/hinweis";
import { OptionButton } from "@/components/options";
import { fillsRound, type NeedReason, type RoundPath } from "@/lib/deepening";
import { observation, PATHS } from "@/lib/deepening-texts";
import { startRound } from "./round-actions";

type Props = {
  /** Below the look back after the 30 questions; otherwise this is the page title. */
  first: boolean;
  left: { theme: string; count: number }[];
  suggestion: { theme: string; reason: NeedReason | null }[];
};

const NOT_ENOUGH = "Für eine Staffel fehlen noch Fragen. Nimm ein weiteres Thema dazu.";

/** "Wie möchtest du weitergehen?": three equal ways into the next round (docs/vertiefen.md). */
export function ChoosePath({ first, left, suggestion }: Props) {
  const [step, setStep] = useState<"path" | "suggestion" | "themes" | "later">("path");
  const [path, setPath] = useState<RoundPath | null>(null);
  const [themes, setThemes] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  const Title = first ? "h2" : "h1";
  const titleClass = `font-display font-bold leading-snug text-tanne ${first ? "mt-12 text-2xl" : "text-3xl"}`;

  function start(chosen: string[]) {
    if (!path) return;
    setError(false);
    startTransition(async () => {
      const r = await startRound({ path, themes: chosen });
      if (!r.ok) setError(true);
    });
  }

  const errorLine = error && (
    <div className="mt-4">
      <Hinweis variant="fehler">Das hat leider nicht geklappt. Bitte versuch es noch einmal.</Hinweis>
    </div>
  );
  const startButton = (chosen: string[]) => (
    <button
      type="button"
      className="btn-primary mt-8 w-full"
      disabled={pending || !fillsRound(left, chosen)}
      onClick={() => start(chosen)}
    >
      {pending ? "Einen Moment …" : "Staffel starten"}
    </button>
  );
  const back = (
    <button type="button" className="btn-quiet mt-2 w-full" disabled={pending} onClick={() => setStep("path")}>
      Zurück
    </button>
  );

  if (left.every((l) => l.count === 0)) {
    return (
      <section>
        <Title className={titleClass}>Du hast alle Vertiefungsfragen gesehen.</Title>
        <p className="mt-3 leading-relaxed text-gray-700">
          Neue gibt es im Moment nicht. Deine Antworten kannst du jederzeit im Verlauf nachlesen.
        </p>
      </section>
    );
  }

  if (step === "later") {
    return (
      <section>
        <Title className={titleClass}>In Ordnung.</Title>
        <p className="mt-3 leading-relaxed text-gray-700">Die Auswahl findest du jederzeit hier unter „Heute“.</p>
        <button type="button" className="btn-quiet mt-2 -ml-4" onClick={() => setStep("path")}>
          Auswahl öffnen
        </button>
      </section>
    );
  }

  if (step === "suggestion") {
    const chosen = suggestion.map((s) => s.theme);
    return (
      <section>
        <Title className={titleClass}>Wo es noch hakt</Title>
        <ul className="mt-5 flex flex-col gap-3">
          {suggestion.map((s) => {
            const [before, after] = observation(s.reason);
            return (
              <li key={s.theme} className="rounded-2xl border border-gray-100 bg-white px-5 py-4">
                <p className="text-base text-tanne">
                  Wir schlagen <b>{s.theme}</b> vor.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-gray-700">
                  {before}
                  <b>{s.theme}</b>
                  {after}
                </p>
              </li>
            );
          })}
        </ul>
        {!fillsRound(left, chosen) && (
          <div className="mt-4">
            <Hinweis>{NOT_ENOUGH}</Hinweis>
          </div>
        )}
        {errorLine}
        {startButton(chosen)}
        <button
          type="button"
          className="btn-secondary mt-3 w-full"
          disabled={pending}
          onClick={() => {
            setThemes(chosen);
            setStep("themes");
          }}
        >
          Themen ändern
        </button>
        {back}
      </section>
    );
  }

  if (step === "themes") {
    const toggle = (t: string) => setThemes(themes.includes(t) ? themes.filter((x) => x !== t) : [...themes, t]);
    return (
      <section>
        <Title className={titleClass}>Selbst wählen</Title>
        <p className="mt-3 leading-relaxed text-gray-700">Du suchst dir aus, was dich gerade beschäftigt.</p>
        <div className="mt-5 flex flex-col gap-2" role="group" aria-label="Themen">
          {left.map((l) =>
            l.count > 0 ? (
              <OptionButton key={l.theme} role="checkbox" size="base" selected={themes.includes(l.theme)} onClick={() => toggle(l.theme)}>
                {themes.includes(l.theme) && <span aria-hidden>✓ </span>}
                {l.theme}
              </OptionButton>
            ) : (
              <p key={l.theme} className="rounded-2xl border border-gray-100 px-4 py-3 text-base leading-snug text-gray-500">
                {l.theme}
                <span className="block text-xs">Alle Fragen beantwortet oder übersprungen</span>
              </p>
            ),
          )}
        </div>
        {themes.length > 0 && !fillsRound(left, themes) && (
          <div className="mt-4">
            <Hinweis>{NOT_ENOUGH}</Hinweis>
          </div>
        )}
        {errorLine}
        {startButton(themes)}
        {back}
      </section>
    );
  }

  return (
    <section>
      <Title className={titleClass}>Wie möchtest du weitergehen?</Title>
      <p className="mt-3 leading-relaxed text-gray-700">Eine Staffel hat 7 Fragen, in deinem Rhythmus.</p>
      <div className="mt-5 flex flex-col gap-3" role="radiogroup" aria-label="Wie möchtest du weitergehen?">
        {PATHS.map((p) => (
          <OptionButton key={p.value} size="base" selected={path === p.value} onClick={() => setPath(p.value)}>
            <span className="block font-bold text-tanne">
              {path === p.value && <span aria-hidden>✓ </span>}
              {p.label}
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-gray-700">{p.description}</span>
          </OptionButton>
        ))}
      </div>
      {errorLine}
      {path === "alle" ? (
        startButton(left.map((l) => l.theme))
      ) : (
        <button
          type="button"
          className="btn-primary mt-8 w-full"
          disabled={!path}
          onClick={() => {
            setThemes([]);
            setStep(path === "hakt" ? "suggestion" : "themes");
          }}
        >
          Weiter
        </button>
      )}
      <button type="button" className="btn-quiet mt-2 w-full" disabled={pending} onClick={() => setStep("later")}>
        Später entscheiden
      </button>
    </section>
  );
}
