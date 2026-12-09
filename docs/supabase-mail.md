# Anmelde-Mails: Absender und Vorlagen

Wie bei PinkMind: Versand über ein Gmail-Konto mit App-Passwort, kein Brevo.
Alles steht in den Supabase-Projekteinstellungen, nicht im Code. Änderungen wirken
sofort nach dem Speichern.

## 1. SMTP (Authentication → Emails → SMTP Settings)

Voraussetzung im Google-Konto, über das versendet wird: **Bestätigung in zwei
Schritten** ist aktiv. Dann unter Google-Konto → Sicherheit → **App-Passwörter** ein
neues Passwort erzeugen (Name z. B. „Supabase Pink Relation“). Es wird einmal angezeigt.

| Feld | Wert |
|---|---|
| Enable custom SMTP | an |
| Sender email | die Gmail-Adresse, über die versendet wird |
| Sender name | `Pink Relation` |
| Host | `smtp.gmail.com` |
| Port | `587` |
| Minimum interval per user | `60` |
| Username | dieselbe Gmail-Adresse |
| Password | das App-Passwort (16 Zeichen, ohne Leerzeichen) |

Gmail akzeptiert als Absender nur die Adresse des angemeldeten Kontos (oder einen
freigeschalteten Alias). Sender email und Username müssen also zusammenpassen.

Danach **Authentication → Rate Limits → Rate limit for sending emails** auf ca. 30
pro Stunde setzen.

Gmail ist eine Übergangslösung (Tageslimit, öfter Spam). Mit eigener Domain später
auf einen Versanddienst umziehen.

## 2. Vorlagen (Authentication → Emails → Templates)

Pink Relation meldet per **Link** an (nicht per Code). Die Link-Zeile muss genau so
bleiben: `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email`. So funktioniert
der Link auch auf einem anderen Gerät als dem, auf dem er angefordert wurde.

Jeweils Betreff und HTML komplett ersetzen.

### Magic Link (Anmeldung bestehender Konten)

Betreff: `Dein Anmeldelink für Pink Relation`

```html
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FBF6F0;padding:32px 12px;font-family:Helvetica,Arial,sans-serif;">
  <tr><td align="center">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px;">
      <tr><td>
        <p style="margin:0 0 28px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#C4959A;">Pink Relation</p>
        <p style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#7B2D4B;">Schön, dass du da bist.</p>
        <p style="margin:0 0 28px;font-size:15px;line-height:1.55;color:#2F2B2D;">Tippe auf den Button, um dich anzumelden. Das klappt auf jedem Gerät.</p>
        <p style="margin:0 0 28px;text-align:center;">
          <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email" style="display:inline-block;background:#7B2D4B;color:#FBF6F0;text-decoration:none;font-size:16px;padding:14px 28px;border-radius:999px;">Jetzt anmelden</a>
        </p>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.55;color:#6B6266;">Der Link gilt eine Stunde und funktioniert einmal.</p>
        <p style="margin:0;font-size:13px;line-height:1.55;color:#6B6266;">Du wolltest dich nicht anmelden? Dann ignoriere diese Nachricht einfach. Ohne den Link passiert nichts.</p>
      </td></tr>
    </table>
  </td></tr>
</table>
```

### Confirm signup (allererste Anmeldung einer neuen Adresse)

Betreff: `Willkommen bei Pink Relation`

```html
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FBF6F0;padding:32px 12px;font-family:Helvetica,Arial,sans-serif;">
  <tr><td align="center">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px;">
      <tr><td>
        <p style="margin:0 0 28px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#C4959A;">Pink Relation</p>
        <p style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#7B2D4B;">Willkommen bei Pink Relation.</p>
        <p style="margin:0 0 28px;font-size:15px;line-height:1.55;color:#2F2B2D;">Schön, dass du da bist. Tippe auf den Button, dann geht es los. Das klappt auf jedem Gerät.</p>
        <p style="margin:0 0 28px;text-align:center;">
          <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email" style="display:inline-block;background:#7B2D4B;color:#FBF6F0;text-decoration:none;font-size:16px;padding:14px 28px;border-radius:999px;">Konto bestätigen</a>
        </p>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.55;color:#6B6266;">Der Link gilt eine Stunde und funktioniert einmal.</p>
        <p style="margin:0;font-size:13px;line-height:1.55;color:#6B6266;">Du hast dich nicht bei Pink Relation angemeldet? Dann ignoriere diese Nachricht einfach. Ohne den Link passiert nichts.</p>
      </td></tr>
    </table>
  </td></tr>
</table>
```

Gestaltet wie bei PinkMind: alles inline in Tabellen, keine Webschriften und Bilder
(Mailprogramme entfernen `<style>` und laden externe Inhalte oft nicht), Georgia statt
Lora als Serifenschrift.
