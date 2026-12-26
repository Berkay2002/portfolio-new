/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  poweredByHeader: false,
  experimental: { inlineCss: true },
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "www.berkay.se" }], destination: "https://berkay.se/:path*", statusCode: 301 },
      // "en" is only the inside name of the English pages.
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      // What people type or share for the CV. Redirects don't see capitals, so /resume.pdf is a rewrite below, or the file would lead to itself.
      ...["/cv", "/cv.pdf", "/resume", "/sv/cv", "/sv/cv.pdf", "/sv/resume", "/sv/resume.pdf"].map((source) => ({ source, destination: "/Resume.pdf", permanent: false })),
      // Left out of the site; not permanent, in case one comes back.
      ...["atom", "free-tv-addon", "agent-tooling", "spotifast", "perfect-six", "clairvoyant", "snapgredient", "primitive-ui", "retrofy", "wikillm"].flatMap((id) => [
        { source: `/projects/${id}`, destination: "/projects", permanent: false },
        { source: `/sv/projects/${id}`, destination: "/sv/projects", permanent: false },
      ]),
    ];
  },
  // Pages live in app/[lang]. English has the plain addresses it always had, Swedish the same ones under /sv.
  // On Vercel a tap on a link asks for the page as <address>.rsc, so .rsc must follow the rule although it looks like a file.
  async rewrites() {
    return { beforeFiles: [], afterFiles: [{ source: "/resume.pdf", destination: "/Resume.pdf" }, { source: "/", destination: "/en" }, { source: "/:path((?!sv(?:[/.]|$)|en(?:[/.]|$)|api/|_next/|index\\.|.*\\.(?!rsc$)\\w+$).+)", destination: "/en/:path" }], fallback: [] };
  },
};

export default nextConfig;
