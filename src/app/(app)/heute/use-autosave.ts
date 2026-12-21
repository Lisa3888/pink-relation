"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveReflection } from "./actions";

const DELAY_MS = 1000;

/**
 * Texts typed since the app was loaded. The navigation prefetches pages, so coming back to /heute may
 * show a copy from before the last save; without this the old text would appear and overwrite the new one.
 * In memory only, written in the browser only.
 */
const drafts = new Map<string, { note: string; result: string }>();

export const draftOf = (userQuestionId: string) => drafts.get(userQuestionId);

/**
 * Saves note and result shortly after typing stops, and at once when the app is left (other tab,
 * other app, other page). Returns true while the text on screen is the saved one (after a change).
 */
export function useAutosave(userQuestionId: string, note: string, result: string): boolean {
  const key = JSON.stringify([note, result]);
  const latest = useRef({ note, result, key });
  const sent = useRef(key);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const save = useCallback(async () => {
    const now = latest.current;
    if (now.key === sent.current) return;
    sent.current = now.key;
    const r = await saveReflection({ userQuestionId, note: now.note, result: now.result }).catch(() => ({ ok: false }));
    if (r.ok) setSavedKey(now.key);
    else if (sent.current === now.key) sent.current = ""; // try again on the next occasion
  }, [userQuestionId]);

  useEffect(() => {
    if (key !== latest.current.key) drafts.set(userQuestionId, { note, result });
    latest.current = { note, result, key };
    const timer = setTimeout(save, DELAY_MS);
    return () => clearTimeout(timer);
  }, [userQuestionId, note, result, key, save]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      void save();
    };
  }, [save]);

  return savedKey === key;
}
