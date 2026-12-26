import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Every address that has no page of its own ends here, inside the layout, so the 404 has the bar and the right language.
export const dynamicParams = true;

export async function generateMetadata({ params }: PageProps<"/[lang]/[...rest]">): Promise<Metadata> {
  const { lang } = await params;
  return { title: `${lang === "sv" ? "Sidan finns inte" : "Page not found"} | Berkay Orhan`, robots: { index: false } };
}

export default function Rest() {
  notFound();
}
