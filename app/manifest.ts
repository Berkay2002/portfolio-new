import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Berkay Orhan",
    short_name: "Berkay Orhan",
    description: "Berkay Orhan's film, engine, apps and research.",
    start_url: "/",
    display: "minimal-ui",
    background_color: "#0c4a3b",
    theme_color: "#0c4a3b",
    icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "maskable" as const })),
  };
}
