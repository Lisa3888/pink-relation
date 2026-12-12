"use client";

import { useActionState } from "react";
import { requestMagicLink, type LoginState } from "./actions";

const initial: LoginState = { status: "idle" };

export function LoginForm() {
  const [state, action, pending] = useActionState(requestMagicLink, initial);

  if (state.status === "sent") {
    return (
      <div className="rounded-2xl bg-salbei-leise px-5 py-5" role="status">
        <p className="font-display font-bold text-xl text-tanne">Schau in dein Postfach.</p>
        <p className="mt-3 text-sm leading-relaxed">
          Wir haben dir einen Anmeldelink an <strong>{state.email}</strong> geschickt. Du kannst
          ihn auf diesem oder einem anderen Gerät öffnen.
        </p>
        <p className="mt-3 text-sm text-gray-700">
          Nichts angekommen? Sieh im Spam-Ordner nach oder lade die Seite neu und versuch es noch
          einmal.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label htmlFor="email" className="text-sm font-bold">
        Deine E-Mail-Adresse
      </label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        defaultValue={state.email}
        placeholder="name@beispiel.de"
        className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-salbei"
      />
      {state.status === "error" && (
        <p className="text-sm text-tanne" role="alert">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Wird gesendet …" : "Anmeldelink senden"}
      </button>
      <p className="text-xs leading-relaxed text-gray-500">
        Kein Passwort nötig. Du bekommst einen Link per E-Mail, mit dem du dich anmeldest.
      </p>
    </form>
  );
}
