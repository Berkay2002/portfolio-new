"use client";

import { useEffect, useRef, useState } from "react";

export type TowerWords = Record<"label" | "first" | "out" | "in" | "both" | "needs" | "kept" | "write" | "undo" | "wrote" | "files" | "floor", string>;
// From the top of the tower down. `both` are Auth0's pages for the example list, which need the database too.
const parts = [
  { name: "Docker", files: ["docker-compose.yml", ".dockerignore", "web/Dockerfile", "api/Dockerfile"] },
  { name: "Auth0", files: ["auth0.ts", "proxy.ts", "auth.py", "test_auth.py"], both: ["api.ts", "api.test.ts", "auth-guard.ts", "auth-guard.test.ts", "actions.ts", "dashboard/page.tsx"] },
  { name: "Postgres", files: ["app/__init__.py", "routes/__init__.py", "database.py", "models.py", "schemas.py", "repository.py", "todos.py", "alembic.ini", "env.py", "script.py.mako", "0001_create_todos.py", "test_todos.py"] },
  { name: "ShadCN", files: ["web/components.json", "ui/components.json", "ui/package.json", "ui/tsconfig.json", "ui/postcss.config.mjs", "globals.css", "web/postcss.config.mjs"] },
];
const DOCKER = 0, AUTH = 1, DB = 2;
const floor = ["layout.tsx", "page.tsx", "next.config.ts", "web/package.json", "web/tsconfig.json", "main.py", "pyproject.toml", "api/package.json", "test_health.py", "package.json", "pnpm-workspace.yaml", "turbo.json", "tsconfig.json", "tsconfig.base.json", "doctor.cjs", "stackkit.config.json", "eslint.config.mjs", "prettier.config.mjs", "ruff.toml", "mypy.ini", ".gitignore", "README.md"];

// How many files there are with these parts in: .env.example comes with either of the two that have secrets.
const total = (out: number[]) => floor.length + parts.reduce((n, p, i) => n + (out.includes(i) ? 0 : p.files.length + (p.both && !out.includes(DB) ? p.both.length : 0)), 0) + (out.includes(DB) && out.includes(AUTH) ? 0 : 1);

export function Tower({ t }: { t: TowerWords }) {
  const [out, setOut] = useState([DOCKER]); // the last one taken out lies on top
  const [mine, setMine] = useState(false);
  const [says, setSays] = useState<string>();
  const list = useRef<HTMLUListElement>(null);
  const order = [...out.toReversed(), ...parts.map((_, i) => i).filter((i) => !out.includes(i))];

  // Every block has its own place in the page and moves from there to where it lies now, so nothing below the tower moves.
  useEffect(() => {
    const blocks = [...list.current!.children] as HTMLElement[];
    const place = () => {
      let y = 0;
      const gap = parseFloat(getComputedStyle(list.current!).rowGap) || 0;
      for (const i of order) {
        (blocks[i]!.firstElementChild as HTMLElement).style.translate = `0 ${y - blocks[i]!.offsetTop}px`;
        y += blocks[i]!.offsetHeight + gap;
      }
    };
    place();
    const sized = new ResizeObserver(place);
    sized.observe(list.current!);
    return () => sized.disconnect();
  });

  const press = (i: number) => {
    const { name } = parts[i]!, was = out.includes(i);
    if (!was && i === AUTH && mine) return setSays(t.kept);
    const next = was ? out.filter((o) => o !== i) : [...out, i], k = Math.abs(total(next) - total(out));
    setOut(next);
    const more = i === DB && !next.includes(AUTH) && !was ? t.both : i === AUTH && was && next.includes(DB) ? t.needs : "";
    setSays(`${(was ? t.in : t.out).replace("{part}", name).replace("{k}", String(k))} ${more}`);
  };
  return (
    <div className="stk-tower">
      <ul aria-label={t.label} ref={list}>
        {parts.map((p, i) => {
          const gone = out.includes(i);
          return (
            <li key={p.name}>
              <button aria-pressed={!gone} className="stk-block" onClick={() => press(i)} type="button">
                <b>{p.name}</b>
                <span aria-hidden="true" className="stk-files">
                  {p.files.map((f) => <i className={mine && f === "auth.py" ? "mine" : undefined} key={f}>{f} </i>)}
                  {p.both?.map((f) => <i className={out.includes(DB) ? "gone" : undefined} key={f}>{f} </i>)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="stk-floor"><b>{t.floor}</b><span className="stk-files">{floor.map((f) => <i key={f}>{f} </i>)}<i className={out.includes(DB) && out.includes(AUTH) ? "gone" : undefined}>.env.example </i></span></div>
      <div className="stk-says">
        <p aria-live="polite"><b>{t.files.replace("{n}", String(total(out)))}</b> <span>{says ?? t.first}</span></p>
        <button disabled={out.includes(AUTH)} onClick={() => { setMine(!mine); setSays(mine ? undefined : t.wrote); }} type="button">{mine ? t.undo : t.write}</button>
      </div>
    </div>
  );
}
