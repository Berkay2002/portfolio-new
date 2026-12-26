"use client";

import { useParams } from "next/navigation";

// not-found and error pages get no params from Next, so the page is made in both languages and this shows the right one.
export function InLanguage({ en, sv }: { en: React.ReactNode; sv: React.ReactNode }) {
  return useParams().lang === "sv" ? sv : en;
}
