"use client";

import { useEffect, useRef, useState } from "react";
import { css } from "./parts";
import { first, read, type Scene, type Things } from "./retrofy-wish";

export type PaintWords = {
  write: string; send: string; wishes: string[]; demo: string; ideas: string; back: string; original: string; line: string; note: string; unknown: string; same: string;
  view: string; time: Record<Scene["time"], string>; season: Record<Scene["season"], string>; rain: string; bow: string; things: Record<Things, [string, string]>;
};
type Step = { id: number; wish: string; scene: Scene };

const mix = (a: string, b: string, much: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - much) + parseInt(b.slice(i, i + 2), 16) * much).toString(16).padStart(2, "0")).join("")}`;
const land: Record<Scene["season"], [string, string, string]> = { summer: ["#9cc53b", "#4f9d3c", "#24743c"], autumn: ["#f0a02c", "#d9601f", "#a53a1c"], winter: ["#ffffff", "#e4edf8", "#c3d4ec"], spring: ["#b5de62", "#7cc24f", "#f08db0"] };
// An evening has colours of its own: green under a red light would only be brown.
const dusk: typeof land = { summer: ["#dd6a48", "#a83a5e", "#6e2562"], autumn: ["#e58f3a", "#c4452f", "#7e2448"], winter: ["#f6c3c0", "#d58fae", "#9c669f"], spring: ["#e0925c", "#ad5f7c", "#d65a90"] };
const skies: Record<Scene["season"], string> = { summer: "#f4c430", autumn: "#f8d79a", winter: "#a5d2ef", spring: "#8fd6ee" };
const crowns: Record<Scene["season"], string[]> = { summer: ["#17603a"], autumn: ["#ffc933", "#e2451f"], winter: ["#2f7168"], spring: ["#ffc4dc", "#ff9cc4"] };
const trees = [[1092, 742, 1.15], [472, 716, 0.95], [1186, 744, 0.85], [394, 720, 0.75], [1000, 756, 0.8]], houses = [[640, 742, 1.15], [856, 776, 0.85], [1254, 742, 0.7]], balloons = [[560, 392, 1], [800, 352, 0.62], [1180, 470, 0.72]];
const stars = [[380, 250, 4], [452, 420, 3], [516, 236, 3], [610, 372, 5], [676, 252, 3], [720, 446, 3], [806, 318, 4], [872, 226, 3], [905, 404, 3], [1140, 252, 4], [1180, 398, 3], [1232, 286, 3], [60, 300, 4], [150, 430, 3], [232, 262, 3], [310, 360, 4], [1330, 380, 4], [1420, 262, 3], [1500, 410, 4], [1560, 300, 3]];
const at = ([x, y, s]: number[]) => `translate(${x} ${y}) scale(${s})`;

// The landscape, drawn for this page. Everything that a wish can change is a colour or a thing in it.
function Land({ scene: { time, season, rain, bow, hills, sky, ...has } }: { scene: Scene }) {
  const dim = (c: string) => { const wet = rain ? mix(c, "#66788c", 0.3) : c; return time === "night" ? mix(wet, "#131c5a", 0.66) : time === "evening" ? mix(wet, "#8a1f4e", 0.5) : wet; };
  const lit = time === "day" ? "#fff6dc" : "#ffd75e", ground = (hills ? [mix(hills, "#ffffff", 0.35), hills, mix(hills, "#2a0c2c", 0.3)] : time === "evening" ? dusk[season] : land[season]).map((c) => time === "evening" && !hills ? (rain ? mix(c, "#66788c", 0.3) : c) : dim(c)), snow = season === "winter";
  const above = sky ?? (time === "night" ? "#17215f" : time === "evening" ? "#f4702a" : skies[season]), air = rain ? mix(above, time === "night" ? "#2c3658" : "#7f97b0", 0.75) : above;
  return (
    <svg aria-hidden="true" preserveAspectRatio="xMidYMax slice" viewBox="0 0 1600 900">
      <rect fill={air} height="900" width="1600" />
      {time === "night" ? <>{rain ? null : stars.map(([x, y, r]) => <circle cx={x} cy={y} fill="#fff3c9" key={x} r={r} />)}<path d="M1034 306A92 92 0 1 0 1098 432A78 78 0 0 1 1034 306Z" fill="#fff3c9" /></>
        : time === "evening" ? <g fill="#ffd23f"><circle cx="850" cy="520" opacity="0.2" r="270" /><circle cx="850" cy="520" r="186" /></g> : <circle cx="1010" cy="400" fill="#f0501e" r="88" />}
      {bow ? <g fill="none" opacity={time === "night" ? 0.6 : 1} strokeWidth="25">{["#e0301e", "#f5822a", "#ffd23f", "#2f9a48", "#2f6fe0", "#8a4fd0"].map((c, i) => <circle cx="760" cy="690" key={c} r={385 - i * 24} stroke={c} />)}</g> : null}
      {has.balloons.map((c, i) => { const own = c || ["#e0301e", "#2f6fe0", "#ffffff"][i]!; return (
        <g key={i} transform={at(balloons[i]!)}><path d="M-86 -20A86 86 0 0 1 86 -20C86 34 40 62 22 98H-22C-40 62 -86 34 -86 -20Z" fill={dim(own)} /><path d="M-34 -99.5A86 86 0 0 1 34 -99.5C62 -20 40 50 12 98H-12C-40 50 -62 -20 -34 -99.5Z" fill={dim(own === "#ffffff" ? "#ffd23f" : "#ffffff")} /><path d="M-20 98L-15 128M20 98L15 128" stroke={dim("#4a1f12")} strokeWidth="4" /><path d="M-20 126H20L16 156H-16Z" fill={dim("#7a3a1c")} /></g>
      ); })}
      {rain ? <g fill={mix(air, time === "night" ? "#0d1438" : "#ffffff", 0.5)}>{[[970, 396, 1.25], [560, 356, 1], [1340, 346, 1.05], [190, 376, 1.1]].map((c) => <path d="M-150 40A46 46 0 0 1 -112 -34A74 74 0 0 1 22 -66A62 62 0 0 1 116 -24A40 40 0 0 1 150 40Z" key={c[0]} transform={at(c)} />)}</g> : null}
      <path d="M0 560C200 440 380 430 560 520S900 640 1100 500S1450 430 1600 520V900H0Z" fill={ground[0]} />
      <path d="M0 690C220 600 420 610 620 680S1000 740 1200 640S1500 590 1600 640V900H0Z" fill={ground[1]} />
      {has.trees.map((c, i) => <g key={i} transform={at(trees[i]!)}><path d="M-9 0V-80H9V0Z" fill={dim("#4a2416")} /><ellipse cy="-124" fill={dim(c || crowns[season][i % crowns[season].length]!)} rx="54" ry="72" />{snow ? <path d="M-56 -140A56 75 0 0 1 56 -140Q36 -120 18 -136T-14 -132T-56 -140Z" fill={dim("#ffffff")} /> : null}</g>)}
      {has.houses.map((c, i) => { const own = c || "#c3271b"; return (
        <g key={i} transform={at(houses[i]!)}><path d="M-70 40V-84H70V40Z" fill={dim(own)} /><path d="M-84 -78L0 -146L84 -78Z" fill={dim("#3a1720")} />{snow ? <path d="M-91 -76L0 -151L91 -76H54L0 -118L-54 -76Z" fill={dim("#ffffff")} /> : null}<path d="M-14 40V-32H20V40Z" fill={dim(own === "#ffffff" ? "#3a1720" : "#ffffff")} /><path d="M-54 -58H-26V-26H-54ZM34 -58H56V-26H34Z" fill={lit} stroke={dim(own === "#ffffff" ? "#3a1720" : "#ffffff")} strokeWidth="5" /></g>
      ); })}
      <path d="M0 790C300 700 520 760 800 770S1300 700 1600 740V900H0Z" fill={ground[2]} />
      {rain ? <path d={Array.from({ length: 74 }, (_, i) => `M${(i * 377) % 1640} ${380 + ((i * 211) % 440)}l-13 44`).join("")} stroke={mix(air, "#ffffff", 0.6)} strokeLinecap="round" strokeWidth="5" /> : null}
      <path d="M0 872C300 790 640 850 900 846S1400 800 1600 846V900H0Z" fill="#3a0f3a" />
    </svg>
  );
}

export function Paint({ t, children }: { t: PaintWords; children: React.ReactNode }) {
  const done: Step[] = [{ id: 0, wish: "", scene: first }, { id: 1, wish: t.demo, scene: read(t.demo, first)! }];
  const [line, setLine] = useState(done), [gone, setGone] = useState<Step[]>([]), [text, setText] = useState(t.demo), [says, setSays] = useState(t.note);
  const [pass, setPass] = useState<{ n: number; from: Scene; back: boolean }>();
  const box = useRef<HTMLDivElement>(null), row = useRef<HTMLOListElement>(null), field = useRef<HTMLTextAreaElement>(null), timer = useRef<ReturnType<typeof setInterval>>(undefined), ids = useRef(2);
  const now = line.at(-1)!;

  const show = (from: Scene, back = false) => setPass({ n: ids.current++, from, back });
  // The original is the first small picture, and the browser keeps the last 50, as in the app (historyUtils.ts).
  const wish = (said: string) => {
    clearInterval(timer.current);
    const to = read(said, now.scene);
    if (!to || JSON.stringify(to) === JSON.stringify(now.scene)) { setSays(to ? t.same : t.unknown); return; }
    show(now.scene); setGone([]); setSays(t.note);
    setLine([...line, { id: ids.current++, wish: said.trim(), scene: to }].slice(-50));
  };
  // Going back to one removes those after it (handleRevert in page.tsx).
  const back = (i: number) => { clearInterval(timer.current); show(now.scene, true); setGone(line.slice(i + 1)); setLine(line.slice(0, i + 1)); setText(line[i]!.wish); setSays(t.note); };

  // The first wish is written when one gets there. It is finished from the start for whoever wants less motion, has no script, or is there already.
  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.5) return;
    setLine((l) => l.slice(0, 1)); setText("");
    const see = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return;
      see.disconnect();
      let n = 0;
      timer.current = setInterval(() => {
        setText(t.demo.slice(0, ++n));
        if (n < t.demo.length + 6) return;
        clearInterval(timer.current);
        setPass({ n: 1, from: first, back: false });
        setLine([{ id: 0, wish: "", scene: first }, { id: 1, wish: t.demo, scene: read(t.demo, first)! }]);
      }, 40);
    }, { threshold: 0.6 });
    see.observe(el);
    return () => { see.disconnect(); clearInterval(timer.current); };
  }, [t.demo]);
  useEffect(() => { const r = row.current!; r.scrollTo({ left: r.scrollWidth, behavior: "smooth" }); }, [line]);

  const s = now.scene, many = (k: Things) => s[k].length ? `${s[k].length} ${t.things[k][s[k].length > 1 ? 1 : 0]}` : "";
  const said = `${t.view}: ${[t.season[s.season], t.time[s.time], s.rain && t.rain, s.bow && t.bow, many("trees"), many("houses"), many("balloons")].filter(Boolean).join(", ")}.`;
  return (
    <div className="rfy-all">
      <div className="rfy-view" ref={box}>
        {pass ? <Land scene={pass.from} /> : null}
        <div className={pass ? `rfy-new ${pass.back ? "rfy-undo" : ""}` : ""} key={pass?.n} onAnimationEnd={(e) => e.target === e.currentTarget && setPass(undefined)}><Land scene={s} /></div>
        {pass ? <div aria-hidden="true" className={`rfy-beam ${pass.back ? "rfy-undo" : ""}`} key={`b${pass.n}`}><svg viewBox="0 0 100 700"><path d="M4 4H36L50 18L64 4H96V34H72L62 44V656L72 666H96V696H64L50 682L36 696H4V666H28L38 656V44L28 34H4Z" fill="#fff" stroke="#3a0f3a" strokeWidth="6" /></svg></div> : null}
        <svg aria-hidden="true" className="rfy-eaves" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1600 120"><path d="M0 0H1600V34A170 170 0 0 1 1384 40A110 110 0 0 1 1232 30A210 210 0 0 1 934 44A120 120 0 0 1 772 28A190 190 0 0 1 508 46A100 100 0 0 1 372 32A230 230 0 0 1 62 42A90 90 0 0 1 0 36Z" fill="#f4c430" /></svg>
        <p className="vh" role="status">{said}</p>
      </div>
      <div className="rfy-panel">
        <ol aria-label={t.line} className="rfy-line" ref={row}>
          {line.map((x, i) => <li key={x.id}><button aria-current={i === line.length - 1 ? "step" : undefined} aria-label={`${i === line.length - 1 ? "" : `${t.back}: `}${x.wish || t.original}`} onClick={() => i < line.length - 1 && back(i)} type="button"><Land scene={x.scene} /></button></li>)}
          {gone.map((x, i) => <li aria-hidden="true" className="rfy-gone" key={x.id} onAnimationEnd={() => i === gone.length - 1 && setGone([])} style={css({ "--n": i })}><i><Land scene={x.scene} /></i></li>)}
        </ol>
        <form className="rfy-form" onSubmit={(e) => { e.preventDefault(); wish(text); if (matchMedia("(pointer: coarse)").matches) field.current!.blur(); }}>
          <label htmlFor="rfy-wish">{t.write}</label>
          <div><textarea autoComplete="off" enterKeyHint="send" id="rfy-wish" maxLength={200} onChange={(e) => setText(e.target.value)} onFocus={(e) => { clearInterval(timer.current); e.target.select(); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} ref={field} rows={2} value={text} /><button type="submit">{t.send}</button></div>
        </form>
        <div aria-label={t.ideas} className="rfy-ideas" role="group">{t.wishes.map((w) => <button key={w} onClick={() => { setText(w); wish(w); }} type="button">{w}</button>)}</div>
        <p aria-live="polite" className="rfy-says">{says}</p>
        {children}
      </div>
    </div>
  );
}
