"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FieldTitle, OptionButton, Scale } from "@/components/options";
import {
  DEEPEN,
  DISCUSSED,
  EXPERIENCES,
  FEELINGS,
  PARTNER_EASE,
  type FeedbackType,
} from "@/lib/feedback";
import { saveFeedback } from "./actions";

function useSubmit(userQuestionId: string, type: FeedbackType) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const submit = (answers: Record<string, unknown>) =>
    startTransition(async () => {
      setError(false);
      const r = await saveFeedback({ userQuestionId, type, answers });
      if (r.ok) router.refresh();
      else setError(true);
    });
  return { pending, error, submit };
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
        <p className="mb-4 text-sm text-tanne" role="alert">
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

function Intro({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1 className="font-display text-2xl leading-snug text-tanne">{title}</h1>
      <p className="mt-3 mb-8 text-sm text-gray-700">{text}</p>
    </>
  );
}

// ---------------------------------------------------------------------------

export function QuestionFeedbackForm({ userQuestionId }: { userQuestionId: string }) {
  const { pending, error, submit } = useSubmit(userQuestionId, "question");
  const [feelings, setFeelings] = useState<string[]>([]);
  const [tip, setTip] = useState<number | "unused" | null>(null);
  const [deepen, setDeepen] = useState<string | null>(null);

  return (
    <section>
      <Intro title="Wie war die Frage für dich?" text="Dauert unter einer Minute. Nur du siehst deine Antworten." />
      <FieldTitle>Wie empfandest du die Frage?</FieldTitle>
      <div className="flex flex-col gap-2" role="group">
        {FEELINGS.map((f) => (
          <OptionButton key={f} role="checkbox" selected={feelings.includes(f)} onClick={() => setFeelings(toggle(feelings, f))}>
            {f}
          </OptionButton>
        ))}
      </div>

      <div className="mt-8">
        <FieldTitle>Wie hilfreich war der Tipp für dich?</FieldTitle>
        <Scale label="Hilfreich, von 1 bis 5" value={typeof tip === "number" ? tip : null} onChange={setTip} />
        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>wenig</span>
          <span>sehr</span>
        </div>
        <div className="mt-3">
          <OptionButton selected={tip === "unused"} onClick={() => setTip("unused")}>
            Ich habe ihn nicht genutzt.
          </OptionButton>
        </div>
      </div>

      <div className="mt-8">
        <FieldTitle>Möchtest du dieses Thema weiter vertiefen?</FieldTitle>
        <div className="flex flex-col gap-2" role="radiogroup">
          {DEEPEN.map((o) => (
            <OptionButton key={o.value} selected={deepen === o.value} onClick={() => setDeepen(o.value)}>
              {o.label}
            </OptionButton>
          ))}
        </div>
      </div>

      <Actions
        pending={pending}
        error={error}
        onSave={() => submit({ feelings, tipHelpful: tip, deepen })}
        onLater={() => submit({ dismissed: true })}
      />
    </section>
  );
}

// ---------------------------------------------------------------------------

export function SelfFeedbackForm({ userQuestionId }: { userQuestionId: string }) {
  const { pending, error, submit } = useSubmit(userQuestionId, "self");
  const [helpful, setHelpful] = useState<number | null>(null);
  const [intention, setIntention] = useState<"yes" | "no" | null>(null);
  const [intentionText, setIntentionText] = useState("");

  return (
    <section>
      <Intro title="Dein Gespräch mit dir selbst" text="Ein kurzer Blick zurück, nur für dich." />
      <FieldTitle>Hat dir das Ergebnis etwas gebracht?</FieldTitle>
      <Scale label="Von 1 bis 5" value={helpful} onChange={setHelpful} />
      <div className="mt-2 flex justify-between text-xs text-gray-500">
        <span>wenig</span>
        <span>viel</span>
      </div>

      <div className="mt-8">
        <FieldTitle>Hast du dir etwas vorgenommen?</FieldTitle>
        <div className="flex flex-col gap-2" role="radiogroup">
          <OptionButton selected={intention === "yes"} onClick={() => setIntention("yes")}>
            Ja
          </OptionButton>
          {intention === "yes" && (
            <textarea
              aria-label="Was hast du dir vorgenommen?"
              placeholder="Und zwar … (freiwillig)"
              value={intentionText}
              onChange={(e) => setIntentionText(e.target.value)}
              rows={3}
              maxLength={2000}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-salbei"
            />
          )}
          <OptionButton selected={intention === "no"} onClick={() => setIntention("no")}>
            Nein
          </OptionButton>
        </div>
      </div>

      <Actions
        pending={pending}
        error={error}
        onSave={() => submit({ resultHelpful: helpful, intention, intentionText })}
        onLater={() => submit({ dismissed: true })}
      />
    </section>
  );
}

// ---------------------------------------------------------------------------

export function ConversationFeedback({
  userQuestionId,
  previous,
}: {
  userQuestionId: string;
  previous?: string;
}) {
  const [open, setOpen] = useState(false);
  const { pending, error, submit } = useSubmit(userQuestionId, "conversation");
  const [discussed, setDiscussed] = useState<string | null>(null);
  const [experiences, setExperiences] = useState<string[]>([]);
  const [partnerEase, setPartnerEase] = useState<string | null>(null);
  const [takeaway, setTakeaway] = useState("");

  if (!open) {
    return (
      <div className="mt-6 rounded-2xl border border-gray-100 bg-white px-5 py-4">
        <p className="font-medium">
          {previous === "not_yet" ? "Habt ihr inzwischen darüber gesprochen?" : "Habt ihr schon darüber gesprochen?"}
        </p>
        <p className="mt-1 text-sm text-gray-700">Wenn ja, halte kurz fest, wie es für dich war.</p>
        <button type="button" className="btn-secondary mt-4" onClick={() => setOpen(true)}>
          Gespräch festhalten
        </button>
      </div>
    );
  }

  return (
    <section className="mt-6 rounded-2xl border border-gray-100 bg-white px-5 py-5">
      <FieldTitle>Hast du die Frage mit deiner*m Partner*in besprochen?</FieldTitle>
      <div className="flex flex-col gap-2" role="radiogroup">
        {DISCUSSED.map((o) => (
          <OptionButton key={o.value} selected={discussed === o.value} onClick={() => setDiscussed(o.value)}>
            {o.label}
          </OptionButton>
        ))}
      </div>

      {discussed === "yes" && (
        <>
          <div className="mt-8">
            <FieldTitle>Wie hast du das Gespräch erlebt?</FieldTitle>
            <div className="flex flex-col gap-2" role="group">
              {EXPERIENCES.map((e) => (
                <OptionButton key={e} role="checkbox" selected={experiences.includes(e)} onClick={() => setExperiences(toggle(experiences, e))}>
                  {e}
                </OptionButton>
              ))}
            </div>
          </div>
          <div className="mt-8">
            <FieldTitle>Wie hast du deine*n Partner*in bei dieser Frage erlebt?</FieldTitle>
            <div className="flex flex-col gap-2" role="radiogroup">
              {PARTNER_EASE.map((o) => (
                <OptionButton key={o.value} selected={partnerEase === o.value} onClick={() => setPartnerEase(o.value)}>
                  {o.label}
                </OptionButton>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Das ist nur deine Wahrnehmung und kein Urteil über deine*n Partner*in.
            </p>
          </div>
          <div className="mt-8">
            <label htmlFor="takeaway" className="mb-3 block font-medium">
              Was nimmst du aus dem Gespräch mit?
            </label>
            <textarea
              id="takeaway"
              value={takeaway}
              onChange={(e) => setTakeaway(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Freiwillig"
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-salbei"
            />
            <p className="mt-2 text-xs text-gray-500">Bleibt privat.</p>
          </div>
        </>
      )}

      <Actions
        pending={pending}
        error={error}
        canSave={!!discussed}
        onSave={() => submit({ discussed, experiences, partnerEase, takeaway })}
        onLater={() => setOpen(false)}
        laterLabel="Abbrechen"
      />
    </section>
  );
}
