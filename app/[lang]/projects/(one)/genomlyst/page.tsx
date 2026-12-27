import { House } from "@/components/list/scenes/genomlyst";
import { words } from "@/components/project/copy";
import { Genomlyst, last } from "@/components/project/own/genomlyst";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("genomlyst");
const Art = ({ lang }: { lang: Locale }) => <House alt={words.house[lang]} eager lang={lang} pause={[words.pause[lang], words.play[lang]]} sizes="(max-width: 599px) 92vw, min(56vw, 86svh)" />;
export default own("genomlyst", Genomlyst, last, { Art });
