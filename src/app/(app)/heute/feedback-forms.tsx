"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AutoTextarea } from "@/components/auto-textarea";
import { FieldTitle, OptionButton, Scale } from "@/components/options";
import {
  DISCUSSED,
  EXPERIENCES,
  NOT_DISCUSSED_REASONS,
  PARTNER_EASE,
  ROUND_EXPERIENCES,
  type FeedbackType,
} from "@/lib/feedback";
import { saveFeedback } from "./actions";

/**
 * refresh: reload the page after saving. Off for the reminder card above a new question, because
 * that question may be on its rating step, which a reload would remove.
 */
function useSubmit(userQuestionId: string, type: FeedbackType, refresh = true) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  const submit = (answers: Record<string, unknown>) =>
    startTransition(async () => {
      setError(false);
      const r = await saveFeedback({ userQuestionId, type, answers });
      if (r.ok) {
        setSaved(true);
        if (refresh) router.refresh();
      } else setError(true);
    });
  return { pending, error, saved, submit };
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function Actions({
  pending,
  error,
  onSave,
  onLater,
  laterLabel = "Jetzt nicht",
  canSave = true,
}: {
  canSave?: boolean;
  pending: boolean;
  error: boolean;
  onSave: () => void;
  onLater?: () => void;
  laterLabel?: string;
}) {
  return (
    <div className="mt-8 flex flex-col">
      {error && (
        <p className="mb-4 text-base text-tanne" role="alert">
          Das hat leider nicht geklappt. Bitte versuch es noch einmal.
        </p>
      )}
      <button type="button" className="btn-primary" onClick={onSave} disabled={pending || !canSave}>
        {pending ? "Wird gespeichert …" : "Speichern"}
      </button>
      {onLater && (
        <button type="button" className="btn-quiet mt-2" onClick={onLater} disabled={pending}>
          {laterLabel}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

export function RoundCheckForm({
  userQuestionId,
  round,
  themes,
}: {
  userQuestionId: string;
  round: number;
  themes: string[];
}) {
  const { pending, error, submit } = useSubmit(userQuestionId, "round");
  const [experiences, setExperiences] = useState<string[]>([]);
  const [helpful, setHelpful] = useState<number | "unused" | null>(null);
  const [deepen, setDeepen] = useState<string | null>(null);

  return (
    <section>
      <p className="text-sm text-gray-700">Kurzer Blick zurück, höchstens eine Minute. Andere Nutzer*innen sehen es nicht.</p>
      <h1 className="mt-3 mb-8 font-display font-bold text-2xl leading-snug text-tanne">{`Runde ${round} ist geschafft.`}</h1>
      <FieldTitle>Wie hast du diese Runde erlebt?</FieldTitle>
      <div className="flex flex-col gap-2" role="group">
        {ROUND_EXPERIENCES.map((e) => (
          <OptionButton key={e} role="checkbox" selected={experiences.includes(e)} onClick={() => setExperiences(toggle(experiences, e))}>
            {e}
          </OptionButton>
        ))}
      </div>

      <div className="mt-8">
        <FieldTitle>Wie hilfreich waren Tipps und Impulse insgesamt?</FieldTitle>
        <Scale label="Hilfreich, von 1 bis 5" value={typeof helpful === "number" ? helpful : null} onChange={setHelpful} />
        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>wenig</span>
          <span>sehr</span>
        </div>
        <div className="mt-3">
          <OptionButton selected={helpful === "unused"} onClick={() => setHelpful("unused")}>
            Ich habe sie nicht genutzt.
          </OptionButton>
        </div>
      </div>

      <div className="mt-8">
        <FieldTitle>Welches Thema möchtest du als Nächstes vertiefen?</FieldTitle>
        <div className="flex flex-col gap-2" role="radiogroup">
          {themes.map((t) => (
            <OptionButton key={t} selected={deepen === t} onClick={() => setDeepen(t)}>
              {t}
            </OptionButton>
          ))}
          <OptionButton selected={deepen === "none"} onClick={() => setDeepen("none")}>
            Keines
          </OptionButton>
        </div>
      </div>

      <Actions
        pending={pending}
        error={error}
        onSave={() => submit({ round, experiences, helpful, deepen })}
        onLater={() => submit({ round, dismissed: true })}
      />
    </section>
  );
}

// ---------------------------------------------------------------------------

export function ConversationFeedback({
  userQuestionId,
  previous,
  reminder,
}: {
  userQuestionId: string;
  previous?: string;
  /** Shown above a new question: asks about the last one, can be closed (docs/feedback.md). */
  reminder?: { questionText: string };
}) {
  const { pending, error, saved, submit } = useSubmit(userQuestionId, "conversation", !reminder);
  const [closed, setClosed] = useState(false);
  const [discussed, setDiscussed] = useState<string | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [experiences, setExperiences] = useState<string[]>([]);
  const [partnerEase, setPartnerEase] = useState<string | null>(null);
  const [takeaway, setTakeaway] = useState("");
  if (closed) return null;
  // "Noch nicht" keeps the card; confirm calmly instead of showing the filled form again.
  // The reminder card is not reloaded (see useSubmit), so it confirms every answer the same way.
  if (saved && (discussed === "not_yet" || reminder)) {
    return (
      <p className={`${reminder ? "mb-8" : "mt-6"} text-base text-gray-700`} role="status">
        ✓ Gespeichert.
      </p>
    );
  }

  const title = reminder
    ? "Zur letzten Frage: Habt ihr inzwischen gesprochen?"
    : previous === "not_yet"
      ? "Habt ihr inzwischen darüber gesprochen?"
      : "Habt ihr schon darüber gesprochen?";

  return (
    <section
      aria-label={title}
      className={
        reminder
          ? "mb-8 rounded-2xl border border-gray-100 bg-white px-5 py-5"
          : "mt-6 rounded-xl border border-gray-100 bg-white px-4 py-4"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-bold leading-snug">{title}</p>
        {reminder && (
          <button
            type="button"
            onClick={() => setClosed(true)}
            aria-label="Erinnerung schließen"
            className="-mt-3 -mr-3 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-lg text-gray-500 hover:text-tanne"
          >
            <span aria-hidden>×</span>
          </button>
        )}
      </div>
      {reminder && (
        <p className="mt-1.5 font-display text-lg font-bold leading-snug text-tanne">{reminder.questionText}</p>
      )}

      <div className="mt-4 flex flex-col gap-2" role="radiogroup" aria-label={title}>
        {DISCUSSED.map((o) => (
          <OptionButton size="base" key={o.value} selected={discussed === o.value} onClick={() => setDiscussed(o.value)}>
            {o.label}
          </OptionButton>
        ))}
      </div>

      {(discussed === "not_yet" || discussed === "no") && (
        <div className="mt-8">
          <FieldTitle>
            Magst du sagen, warum? <span className="font-normal text-gray-500">(freiwillig)</span>
          </FieldTitle>
          <div className="flex flex-col gap-2" role="group">
            {NOT_DISCUSSED_REASONS.map((r) => (
              <OptionButton
                key={r.value}
                role="checkbox"
                selected={reasons.includes(r.value)}
                onClick={() => setReasons(toggle(reasons, r.value))}
              >
                {r.label}
              </OptionButton>
            ))}
          </div>
          {reasons.includes("too_hard") && (
            <p className="mt-3 rounded-xl bg-salbei-leise px-4 py-3 text-base leading-relaxed">
              Danke, dass du auf dich achtest. Wenn dich das Thema gerade sehr belastet, findest du auf der{" "}
              <Link href="/hilfe" className="text-tanne underline underline-offset-4">
                Hilfeseite
              </Link>{" "}
              Menschen, die dir zuhören.
            </p>
          )}
        </div>
      )}

      {discussed === "yes" && (
        <>
          <div className="mt-8">
            <FieldTitle>Wie hast du das Gespräch erlebt?</FieldTitle>
            <div className="flex flex-col gap-2" role="group">
              {EXPERIENCES.map((e) => (
                <OptionButton size="base" key={e} role="checkbox" selected={experiences.includes(e)} onClick={() => setExperiences(toggle(experiences, e))}>
                  {e}
                </OptionButton>
              ))}
            </div>
          </div>
          <div className="mt-8">
            <FieldTitle>Wie hast du deine*n Partner*in bei dieser Frage erlebt?</FieldTitle>
            <div className="flex flex-col gap-2" role="radiogroup">
              {PARTNER_EASE.map((o) => (
                <OptionButton size="base" key={o.value} selected={partnerEase === o.value} onClick={() => setPartnerEase(o.value)}>
                  {o.label}
                </OptionButton>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Das ist nur deine Wahrnehmung und kein Urteil über deine*n Partner*in.
            </p>
          </div>
          <div className="mt-8 flex flex-col">
            <label htmlFor={`takeaway-${userQuestionId}`} className="mb-3 block font-bold">
              Was nimmst du aus dem Gespräch mit?
            </label>
            <AutoTextarea
              id={`takeaway-${userQuestionId}`}
              value={takeaway}
              onChange={(e) => setTakeaway(e.target.value)}
              minRows={3}
              maxLength={2000}
              placeholder="Freiwillig"
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-salbei"
            />
            <p className="mt-2 text-xs text-gray-500">Bleibt privat.</p>
          </div>
        </>
      )}

      {discussed && (
        <Actions
          pending={pending}
          error={error}
          onSave={() =>
            submit(discussed === "yes" ? { discussed, experiences, partnerEase, takeaway } : { discussed, reasons })
          }
        />
      )}
    </section>
  );
}
