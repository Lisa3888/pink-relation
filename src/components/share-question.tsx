"use client";

import { useState } from "react";

// Shares only the question (link or text). Notes and results are never included.
export function ShareQuestion({ questionId, text }: { questionId: number; text: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<"link" | "text" | null>(null);

  const url = () => `${window.location.origin}/frage/${questionId}`;
  const message = () => `Ich würde gern mit dir über diese Frage sprechen:\n„${text}“`;

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Eine Frage für uns", text: message(), url: url() });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    setOpen(true);
  }

  async function copy(kind: "link" | "text") {
    const value = kind === "link" ? url() : `${message()}\n${url()}`;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
    } catch {
      window.prompt("Zum Kopieren markieren:", value);
    }
  }

  return (
    <div className="mt-6">
      <button type="button" className="btn-secondary w-full" onClick={share}>
        Frage mit deiner*m Partner*in teilen
      </button>
      {open && (
        <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-gray-100 bg-white px-5 py-4">
          <p className="text-sm text-gray-700">
            Geteilt wird nur die Frage. Deine Gedanken bleiben privat.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-quiet border border-gray-100" onClick={() => copy("link")}>
              {copied === "link" ? "Link kopiert" : "Link kopieren"}
            </button>
            <button type="button" className="btn-quiet border border-gray-100" onClick={() => copy("text")}>
              {copied === "text" ? "Text kopiert" : "Text kopieren"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
