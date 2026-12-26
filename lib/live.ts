// What GitHub says about the projects' public repositories: last update, latest release and whether the code is
// archived. Refreshed hourly, like lib/github.ts. Without GITHUB_TOKEN or an answer a project is simply missing from the
// result, and the page shows nothing. A repository that isn't public is dropped here, whatever the token may see.
import { projects } from "@/lib/data/portfolio-data";

export type Live = {
  updated: string; // ISO time of the last push to any of the project's repositories
  release?: { name: string; date: string; url: string };
  archived: boolean;
};

type Repo = {
  isArchived: boolean;
  visibility: string;
  pushedAt: string | null;
  latestRelease: { name: string | null; tagName: string; publishedAt: string | null; url: string } | null;
} | null;

const nameOf = /^[\w.-]+\/[\w.-]+$/;

function fail(why: string, detail?: unknown): Record<string, Live> {
  console.error(`[live] ${why}`, detail ?? "");
  // During the hourly refresh the last good page stays up instead of losing its facts.
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw new Error(why);
  return {};
}

// By project id. Read it once in a server component and pass on only what the page shows.
export async function liveFacts(): Promise<Record<string, Live>> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return {};
  const names = [...new Set(projects.flatMap((p) => p.repos ?? []))].filter((n) => nameOf.test(n));
  const query = `{ ${names
    .map((n, i) => {
      const [owner, name] = n.split("/");
      return `r${i}: repository(owner: "${owner}", name: "${name}") { isArchived visibility pushedAt latestRelease { name tagName publishedAt url } }`;
    })
    .join(" ")} }`;
  let data: Record<string, Repo> | undefined;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return fail(`HTTP ${res.status}`);
    // A repository that is gone gives an error beside the others' data, and is null.
    data = (await res.json()).data;
  } catch (e) {
    return fail("request failed", e);
  }
  if (!data) return fail("no data in the response");
  const repo = new Map(names.map((n, i) => [n, data[`r${i}`]]));
  const out: Record<string, Live> = {};
  for (const p of projects) {
    const found = (p.repos ?? []).flatMap((n) => {
      const r = repo.get(n);
      return r?.visibility === "PUBLIC" && r.pushedAt ? [r] : [];
    });
    if (!found.length) continue;
    const latest = found.flatMap((r) => (r!.latestRelease?.publishedAt ? [r!.latestRelease] : [])).sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))[0];
    out[p.id] = {
      updated: found.map((r) => r!.pushedAt!).sort().at(-1)!,
      ...(latest && { release: { name: latest.name || latest.tagName, date: latest.publishedAt!, url: latest.url } }),
      archived: found.every((r) => r!.isArchived),
    };
  }
  return out;
}
