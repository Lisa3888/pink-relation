import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Todo } from "@/components/legal-page";

export const metadata: Metadata = { title: "Datenschutz · Pink Relation" };

// Draft. Must be reviewed before public launch.
export default function PrivacyPage() {
  return (
    <LegalPage title="Datenschutzerklärung">
      <p>Stand: Dezember 2026</p>

      <h2>Wer ist verantwortlich?</h2>
      <p>
        <Todo>Vor- und Nachname, Anschrift, E-Mail-Adresse</Todo>
      </p>

      <h2>Was wir speichern</h2>
      <ul>
        <li>Deine E-Mail-Adresse, damit du dich per Anmeldelink anmelden kannst.</li>
        <li>Deine Einstellungen: gewählter Modus und Rhythmus.</li>
        <li>Welche Fragen dir gezeigt wurden, ob du sie beantwortet oder übersprungen hast und aus welchem Grund.</li>
        <li>Deine Gedanken, Ergebnisse und dein Feedback zu den Fragen. Gedanken und Ergebnisse speichern wir schon, während du schreibst.</li>
        <li>An welchem Tag du zuletzt „Heute schon weitermachen“ genutzt hast.</li>
        <li>
          Im Partnermodus: ob ihr über eine Frage gesprochen habt, wie du das Gespräch erlebt hast, freiwillig den
          Grund, wenn ihr (noch) nicht gesprochen habt, und an welchen Tagen die App dich daran erinnert hat.
        </li>
        <li>Deine kurze Einschätzung nach jeder Frage (1 bis 5) und deine Antworten im Runden-Check, deine kurzen Erkenntnisse und Vorhaben, und ob du Tipp oder Impulse geöffnet hast.</li>
        <li>
          Wenn du nach den 30 Fragen weitermachst: welchen Weg und welche Themen du gewählt hast, Beginn und Ende
          jeder Staffel und deinen freiwilligen Rückblick.
        </li>
        <li>Den Zeitpunkt deiner Einwilligung.</li>
        <li>
          Wenn du die Erinnerung einschaltest: die gewählte Uhrzeit, die Zeitzone deines Geräts, wann du zuletzt
          erinnert wurdest, und die Push-Anmeldung deines Geräts (siehe „Erinnerungen“).
        </li>
      </ul>
      <p>
        Deine Notizen können sehr persönliche Inhalte enthalten, etwa zu Gesundheit oder
        Partnerschaft. Wir speichern sie nur mit deiner ausdrücklichen Einwilligung (Art. 6
        Abs. 1 lit. a und Art. 9 Abs. 2 lit. a DSGVO). Für die Anmeldung und die Funktionen der
        App verarbeiten wir deine Daten zur Erfüllung des Nutzungsvertrags (Art. 6 Abs. 1
        lit. b DSGVO).
      </p>

      <h2>Selbsteinschätzung</h2>
      <p>
        Im Modus „Mit mir selbst“ kannst du zu Beginn, nach 15 und nach 30 Fragen und danach freiwillig nach
        jeder zweiten Staffel kurze Aussagen über dich beantworten (sieben eigene Aussagen und die Kurzform der Self-Compassion Scale). Wir speichern deine
        Antworten und den Zeitpunkt nur mit deiner gesonderten, ausdrücklichen Einwilligung (Art. 9 Abs. 2 lit. a
        DSGVO), weil sie Rückschlüsse auf deine Gesundheit erlauben können. Andere Nutzer*innen sehen sie nicht. Du
        siehst sie im Verlauf als Veränderung gegenüber deiner ersten Messung. Es gibt keine Bewertung, keine Normwerte und keine Diagnose.
        Du kannst die Einwilligung in den Einstellungen jederzeit widerrufen; dann werden alle deine
        Selbsteinschätzungen gelöscht. Beim Löschen deines Kontos werden sie ebenfalls entfernt.
      </p>

      <h2>Auswertung</h2>
      <p>
        Nach den 30 Fragen und nach jeder vierten Staffel wertet die App deine Einschätzungen nach festen Regeln aus.
        Das geschieht in der App und in unserer Datenbank, ohne KI. Für die Auswertung geben wir keine Daten an
        weitere Dienste.
      </p>

      <h2>Erinnerungen</h2>
      <p>
        Die Erinnerung ist freiwillig und standardmäßig aus. Schaltest du sie ein, speichern wir für dein Gerät die
        Push-Anmeldung, die dein Browser dafür erzeugt: eine Adresse beim Push-Dienst deines Browsers und zwei
        Schlüssel. Zweck ist allein, dir zur gewählten Uhrzeit die Nachricht „Deine Frage für heute wartet. Fünf
        Minuten genügen.“ zu schicken. Sie enthält nie Inhalte aus der App, keine Frage und keine Antwort.
        Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die du mit dem Einschalten gibst.
      </p>
      <p>
        Die Nachricht wird verschlüsselt über den Push-Dienst des Herstellers deines Browsers zugestellt, etwa
        Google (Chrome, Android), Apple (Safari, iPhone), Mozilla (Firefox) oder Microsoft (Edge). Dieser Dienst sieht
        die Adresse deines Geräts und den Zeitpunkt, aber nicht den Inhalt. Dabei können Daten auch in die USA
        übermittelt werden.
      </p>
      <p>
        Wir speichern die Push-Anmeldung, bis du die Erinnerung ausschaltest, dein Konto löschst oder der Push-Dienst
        meldet, dass es die Anmeldung nicht mehr gibt. Reagierst du auf drei Erinnerungen hintereinander nicht,
        schaltet sie sich aus und die Anmeldung wird gelöscht. Du kannst die Einwilligung jederzeit in den
        Einstellungen widerrufen, indem du die Erinnerung ausschaltest.
      </p>

      <h2>Wer deine Daten sieht</h2>
      <p>
        Deine Antworten sind für andere Nutzerinnen und Nutzer nicht sichtbar. Wir lesen sie im normalen
        Betrieb nicht. Technisch haben die Betreiberin und unser Datenbank-Dienstleister (Supabase) Zugriff auf
        die gespeicherten Daten, etwa für Wartung oder Fehlersuche. Wir greifen nur darauf zu, wenn es dafür
        nötig ist. Wenn
        du eine Frage mit deiner*m Partner*in teilst, wird nur der Text der Frage geteilt, nie deine
        Notizen. Wir werten deine Inhalte nicht für Werbung aus und verkaufen keine Daten. Es
        gibt keine KI-Auswertung.
      </p>

      <h2>Dienstleister</h2>
      <ul>
        <li>
          Supabase (Datenbank und Anmeldung), Server in der EU (Irland).{" "}
          <Todo>Firmensitz prüfen und Auftragsverarbeitungsvertrag abschließen</Todo> Dort läuft auch der
          Versand der Erinnerungen.
        </li>
        <li>
          Nur wenn du die Erinnerung einschaltest: der Push-Dienst deines Browsers (siehe „Erinnerungen“).
        </li>
        <li>
          Vercel Inc. (Hosting der Website). Dabei können technische Zugriffsdaten wie
          IP-Adresse und Zeitpunkt verarbeitet werden, auch in den USA, auf Grundlage von
          Standardvertragsklauseln bzw. des EU-US Data Privacy Framework.{" "}
          <Todo>Auftragsverarbeitungsverträge abschließen und hier bestätigen</Todo>
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        Wir verwenden nur technisch notwendige Cookies, die deine Anmeldung speichern. Es gibt
        kein Tracking und keine Analyse-Cookies.
      </p>

      <h2>Wie lange wir speichern</h2>
      <p>
        Solange dein Konto besteht. Du kannst dein Konto jederzeit in den Einstellungen löschen.
        Dabei werden alle deine Daten sofort und endgültig entfernt.
      </p>

      <h2>Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
        Datenübertragbarkeit und Widerspruch. Eine Einwilligung kannst du jederzeit widerrufen,
        am einfachsten, indem du dein Konto löschst. Außerdem kannst du dich bei einer
        Datenschutz-Aufsichtsbehörde beschweren.
      </p>

      <h2>Kein Ersatz für Therapie</h2>
      <p>
        Pink Relation ist Coaching und keine Therapie. Hilfe in schweren Momenten findest du auf
        der <Link href="/hilfe" className="text-tanne underline underline-offset-4">Hilfeseite</Link>.
      </p>
    </LegalPage>
  );
}
