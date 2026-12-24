"use client";

import { useSyncExternalStore } from "react";

const format = () =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dubai" })
    .format(new Date())
    .replace(/\s?([AP])M/, (_, half: string) => ` ${half.toLowerCase()}m`);

const everyFewSeconds = (update: () => void) => {
  const id = setInterval(update, 5000);
  return () => clearInterval(id);
};

/** "It's 8:52 pm in Dubai", kept current. Falls back to plain words before the page loads. */
export function DubaiTime() {
  const now = useSyncExternalStore(everyFewSeconds, format, () => null);
  return <>{now ? `It’s ${now} in Dubai.` : "Whatever the time in Dubai,"}</>;
}
