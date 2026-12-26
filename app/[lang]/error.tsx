"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

const copy = {
  en: { word: "Oh no", fit: { "--tw": 50, "--ts": 63, "--ww": 79, "--ws": 39.7 }, title: "Something went wrong on this page.", retry: "Try again", home: "Go to the start page" },
  sv: { word: "Aj då", fit: { "--tw": 50, "--ts": 69.6, "--ww": 87, "--ws": 40 }, title: "Något gick fel på den här sidan.", retry: "Försök igen", home: "Till startsidan" },
};

// Everything it needs is written here, because whatever broke may be in the shared parts. `fit` is what lib/site/type.ts gives for the word.
export default function Broken({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const sv = useParams().lang === "sv";
  const t = copy[sv ? "sv" : "en"];
  useEffect(() => console.error(error), [error]);
  return (
    <main id="main" style={{ minHeight: "100svh", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "var(--bar) var(--m) max(40px, 5vw)" }}>
      <style>{":root{--field:#f6c3b2;--ink:#0c4a3b;--deep:#0c4a3b;--pale:#ffefe9;--word:#0c4a3b}"}</style>
      <h1 className="word"><span style={t.fit as React.CSSProperties}>{t.word}</span></h1>
      <p style={{ margin: "0.8em 0 1.2em", fontSize: "1.3em", fontWeight: 600 }}>{t.title}</p>
      <p style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.6em 1.6em" }}>
        <button className="go" onClick={() => retry()} type="button">{t.retry}</button>
        {/* A plain link: a fresh document is the surest way out of an error. */}
        <a className="link" href={sv ? "/sv" : "/"}>{t.home}</a>
      </p>
    </main>
  );
}
