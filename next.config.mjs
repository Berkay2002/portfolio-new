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
      { source: "/cv", destination: "/Resume.pdf", permanent: false },
      { source: "/sv/cv", destination: "/Resume.pdf", permanent: false },
      { source: "/projects/wikillm", destination: "/projects/agent-tooling", permanent: true },
      { source: "/sv/projects/wikillm", destination: "/sv/projects/agent-tooling", permanent: true },
    ];
  },
  // Pages live in app/[lang]. English has the plain addresses it always had, Swedish the same ones under /sv.
  async rewrites() {
    return { beforeFiles: [], afterFiles: [{ source: "/", destination: "/en" }, { source: "/:path((?!sv(?:/|$)|en(?:/|$)|api/|_next/|.*\\.\\w+$).+)", destination: "/en/:path" }], fallback: [] };
  },
};

export default nextConfig;
