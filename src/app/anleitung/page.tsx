import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { MainNav } from "@/components/main-nav";
import { getUserId } from "@/lib/auth";
import type { Mode } from "@/lib/constants";
import { getSetup } from "@/lib/setup";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "So funktioniert's · Pink Relation" };

// Public guide (docs/anleitung-app.md). Sign-in and mode are read only to order the sections;
// no personal data is shown.

type Section = { id: string; title: string; body: React.ReactNode };

function Steps({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <ol className="flex list-decimal flex-col gap-3 pl-5">
      {items.map(([title, text]) => (
        <li key={title}>
          <strong className="font-bold text-tanne">{title}</strong> {text}
        </li>
      ))}
    </ol>
  );
}

function Points({ items }: { items: [string | null, React.ReactNode][] }) {
  return (
    <ul className="flex list-disc flex-col gap-3 pl-5">
      {items.map(([title, text], i) => (
        <li key={i}>
          {title && <strong className="font-bold text-tanne">{title}</strong>} {text}
        </li>
      ))}
    </ul>
  );
}

const textLink = "text-tanne underline underline-offset-4";

const DAY: Section = {
  id: "tag",
  title: "Dein Tag mit der App",
  body: (
    <Steps
      items={[
        [
          "Die Frage lesen.",
          "Pro Tag gibt es höchstens eine Frage zum Beantworten, je nach deinem Rhythmus auch seltener. Nimm dir einen Moment, bevor du antwortest.",
        ],
        [
          "Hilfe holen, wenn du magst.",
          "Tippe auf „Tipp“ für einen Gedankenanstoß. Im Selbstmodus gibt es zusätzlich „Impulse“: weitere Fragen, die tiefer in die eigentliche Frage hineinführen. Beides ist freiwillig und klappt nur auf, wenn du es antippst.",
        ],
        [
          "Gedanken aufschreiben.",
          "Stichworte genügen. Das Feld ist privat. Danach kannst du optional ein „Ergebnis“ festhalten, es bleibt ebenfalls privat. Im Selbstmodus passt die Frage dazu zum Thema, zum Beispiel „Was ist mir aufgefallen?“, und ein Satzanfang hilft beim Einstieg.",
        ],
        [
          "Kurz einschätzen.",
          "Danach kannst du auf eine Zahl von 1 bis 5 tippen. Was die Zahl bedeutet, steht direkt darüber und hängt davon ab, wo du gerade stehst, zum Beispiel „Wie deutlich spüre ich das gerade?“. Das dauert wenige Sekunden. Im Partnermodus kannst du noch einen Satz dazu schreiben, wenn du magst.",
        ],
        [
          "Fertig für heute.",
          "Die nächste Frage kommt zu deinem Rhythmus. Wenn du magst, kannst du einmal am Tag auf „Heute schon weitermachen“ tippen, dann kommt sie sofort.",
        ],
        [
          "Nicht fertig geworden?",
          "Dein Text wird beim Schreiben gespeichert. Am nächsten Tag kannst du die Frage abschließen oder zur nächsten gehen. Hast du schon etwas geschrieben, zählt sie als beantwortet, sonst kommt sie nach drei Tagen wieder.",
        ],
      ]}
    />
  ),
};

const SELF: Section = {
  id: "selbst",
  title: "Beziehung zu mir selbst",
  body: (
    <Points
      items={[
        [
          "Ein Weg über 30 Fragen.",
          "Er beginnt mit einer Einstiegsfrage und endet mit einem Rückblick. Dazwischen kommen sieben Themen vor: Wahrnehmen, Bedürfnisse, Grenzen, Selbstmitgefühl, Wertschätzung, Energie und Werte.",
        ],
        [
          "Jedes Thema kommt viermal vor, jedes Mal etwas tiefer:",
          "erst wahrnehmen (was ist da?), dann verstehen (was steckt dahinter?), dann entscheiden (was will ich?) und zuletzt handeln (was tue ich?). Die Reihenfolge der Themen innerhalb einer Runde ist zufällig.",
        ],
        [
          "Runden-Check.",
          "Nach jeder Runde fragt dich die App einmal kurz, wie du die Runde erlebt hast, wie hilfreich Tipps und Impulse waren und welches Thema du als Nächstes vertiefen möchtest. Das dauert weniger als eine Minute.",
        ],
        [
          "Selbsteinschätzung.",
          "Zu Beginn, nach 15 und nach 30 Fragen kannst du dich kurz selbst einschätzen. Wenn du danach weitermachst, kannst du das nach jeder zweiten Staffel wiederholen. Im Verlauf siehst du dann, was sich gegenüber deinem Start verändert hat. Das ist kein Test und keine Diagnose, und es gibt keine „richtigen“ oder „falschen“ Werte. Dafür fragt die App vorher separat um dein Einverständnis.",
        ],
      ]}
    />
  ),
};

const PARTNER: Section = {
  id: "partner",
  title: "Beziehung zu meiner*m Partner*in",
  body: (
    <Points
      items={[
        [
          "Erst für dich, dann gemeinsam.",
          "Du beantwortest die Frage zuerst für dich allein. Danach entscheidest du selbst, ob und wie du sie mit deiner*m Partner*in besprichst.",
        ],
        [
          "Frage teilen.",
          "Du kannst die Frage als Link oder Text weitergeben. Geteilt wird nur die Frage. Deine*r Partner*in braucht kein Konto und sieht nichts von deinen Antworten.",
        ],
        [
          "Nach dem Gespräch.",
          "Auf „Heute“ fragt die App bei deiner letzten Frage nach, ob ihr darüber gesprochen habt: „Ja“, „Noch nicht“ oder „Nein“. Bei „Ja“ kannst du in wenigen Antippern festhalten, wie es war, und optional, was du mitnimmst. Bei „Noch nicht“ oder „Nein“ kannst du, wenn du magst, den Grund auswählen. Wenn ihr noch nicht gesprochen habt, erinnert die App dich bei der nächsten Frage kurz daran, höchstens zweimal. Die neue Frage wartet deshalb nicht. Auch das sehen andere Nutzer*innen nicht.",
        ],
        [
          "Die Zahl nach jeder Frage",
          "zeigt, wie bereit du dich fühlst, darüber zu sprechen. Sie ist eine Einschätzung für dich, kein Urteil über euch.",
        ],
      ]}
    />
  ),
};

const AFTER: Section = {
  id: "danach",
  title: "Nach den 30 Fragen",
  body: (
    <Points
      items={[
        [
          "Du entscheidest, wie es weitergeht:",
          "„Wo es noch hakt“, „Alle Themen gleichmäßig“ oder „Selbst wählen“. Du kannst das auch später entscheiden.",
        ],
        [
          "Eine Staffel hat 7 Fragen",
          "und läuft in deinem Rhythmus. Am Ende kannst du festhalten, was sich verändert hat.",
        ],
        [
          "Dein Blick zurück:",
          "Nach den 30 Fragen und nach jeder vierten Staffel zeigt dir die App, was ihr an deinen Einschätzungen auffällt. Das folgt festen Regeln, ohne KI, und ist keine Beratung.",
        ],
      ]}
    />
  ),
};

const SKIP: Section = {
  id: "rhythmus",
  title: "Überspringen und Rhythmus",
  body: (
    <Points
      items={[
        [
          "Du kannst jede Frage überspringen,",
          "besonders wenn ein Thema gerade zu schwer oder unpassend ist. Wähle einen Grund oder schreib einen eigenen. Eine übersprungene Frage kommt später noch bis zu zweimal wieder, danach ruht sie.",
        ],
        [
          "Wie oft eine Frage kommt,",
          "bestimmst du: täglich, alle zwei Tage, dreimal pro Woche oder wöchentlich. Du kannst das jederzeit in den Einstellungen ändern.",
        ],
        [
          null,
          "Wenn du mehrere Fragen hintereinander überspringst oder einen ernsten Grund angibst, fragt die App behutsam nach und zeigt Hilfsangebote.",
        ],
      ]}
    />
  ),
};

const DATA: Section = {
  id: "daten",
  title: "Deine Daten",
  body: (
    <Points
      items={[
        [
          null,
          <>
            Deine Antworten, Notizen und Einschätzungen sind für andere Nutzer*innen nicht sichtbar. Was genau mit
            deinen Daten geschieht und wer technisch Zugriff hat, steht in der{" "}
            <Link href="/datenschutz" className={textLink}>
              Datenschutzerklärung
            </Link>
            .
          </>,
        ],
        [null, "Beim Teilen einer Frage wird nur die Frage geteilt."],
        [null, "Im Verlauf findest du deine bisherigen Fragen und Notizen."],
        [
          null,
          "In den Einstellungen kannst du dein Konto mit allen Daten jederzeit löschen. Dabei werden auch deine Geräte für die Erinnerung gelöscht.",
        ],
      ]}
    />
  ),
};

const GOOD_TO_KNOW: Section = {
  id: "gut-zu-wissen",
  title: "Gut zu wissen",
  body: (
    <Points
      items={[
        [
          "Coaching, keine Therapie.",
          <>
            Pink Relation ersetzt keine Beratung und keine Behandlung. Wenn dich etwas stark belastet, findest du
            unter{" "}
            <Link href="/hilfe" className={textLink}>
              „Hilfe in schweren Momenten“
            </Link>{" "}
            Anlaufstellen.
          </>,
        ],
        [
          "Auf dem Handy griffbereit.",
          "Öffne die App im Browser und wähle „Zum Home-Bildschirm“ (iPhone: Teilen-Menü, Android: Browser-Menü). Dann liegt sie wie eine App auf dem Startbildschirm.",
        ],
        [
          "Der Anmelde-Link kommt nicht an?",
          "Schau im Spam-Ordner nach und warte ein bis zwei Minuten. Du brauchst kein Passwort, nur den Link aus der E-Mail.",
        ],
        [
          "Erinnerung.",
          "Wenn du magst, erinnert dich die App an deine Frage. Schalte dafür in den Einstellungen „Erinnerung auf diesem Gerät“ ein und wähle eine Uhrzeit; dein Browser fragt dann, ob er Mitteilungen zeigen darf. Die Erinnerung kommt nur, wenn eine Frage auf dich wartet, höchstens einmal pro Frage. In der Nachricht steht nur „Deine Frage für heute wartet. Fünf Minuten genügen.“, nie eine Frage oder deine Antworten. Auf dem iPhone klappt das nur, wenn du Pink Relation über Safari zum Home-Bildschirm hinzugefügt hast und die App von dort öffnest. Reagierst du dreimal hintereinander nicht, schaltet sich die Erinnerung aus. Du kannst sie jederzeit wieder ein- oder ausschalten.",
        ],
      ]}
    />
  ),
};

/** Section order; the signed-in person's own mode comes first. Returns sections with their open state. */
function arrange(mode: Mode | null): { section: Section; open: boolean }[] {
  const rest = [AFTER, SKIP, DATA, GOOD_TO_KNOW].map((section) => ({ section, open: false }));
  if (!mode) {
    return [
      { section: DAY, open: true },
      { section: SELF, open: false },
      { section: PARTNER, open: false },
      ...rest,
    ];
  }
  const own = mode === "self" ? SELF : PARTNER;
  const other = mode === "self" ? PARTNER : SELF;
  return [
    { section: own, open: true },
    { section: DAY, open: true },
    { section: other, open: false },
    ...rest,
  ];
}

async function currentMode(): Promise<{ signedIn: boolean; mode: Mode | null }> {
  const userId = await getUserId();
  if (!userId) return { signedIn: false, mode: null };
  const setup = await getSetup(await createClient(), userId);
  return { signedIn: true, mode: setup?.mode ?? null };
}

export default async function GuidePage() {
  const { signedIn, mode } = await currentMode();

  return (
    <>
      {/* Signed-in users keep the app navigation here (with "Anleitung" marked as current). */}
      {signedIn && <AppHeader />}
      <main className="page">
        {!signedIn && (
          <Link href="/" className="text-sm tracking-wide text-tanne uppercase">
            Pink Relation
          </Link>
        )}
        <h1 className={`${signedIn ? "" : "mt-4 "}font-display font-bold text-3xl leading-snug text-tanne`}>
          So funktioniert&apos;s
        </h1>
        <p className="mt-4 leading-relaxed text-gray-700">
          Pink Relation bereitet dich in höchstens fünf Minuten am Tag auf ein Gespräch vor, mit dir selbst oder mit
          deiner*m Partner*in. Das Gespräch selbst findet außerhalb der App statt. Die App gibt dir die Frage, ein
          bisschen Hilfe beim Nachdenken und einen Ort für deine Gedanken. Was du aufschreibst, ist privat. Andere
          Nutzer*innen sehen es nicht.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          {arrange(mode).map(({ section, open }) => (
            <details
              key={section.id}
              open={open}
              className="group rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 [&::-webkit-details-marker]:hidden">
                <h2 className="font-display text-lg font-bold text-tanne">{section.title}</h2>
                <span aria-hidden className="text-tanne transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <div className="px-5 pb-5 text-sm leading-relaxed text-gray-700">{section.body}</div>
            </details>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3">
          <Link href={signedIn ? "/heute" : "/login"} className="btn-primary w-full">
            {signedIn ? "Zu meiner Frage" : "Anmelden"}
          </Link>
          <Link href="/hilfe" className="btn-quiet self-start px-0">
            Zur Hilfe in schweren Momenten
          </Link>
        </div>
      </main>
      {signedIn && <MainNav />}
    </>
  );
}
