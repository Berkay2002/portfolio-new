import { Bars } from "@/components/list/scenes/kliv";
import { words } from "@/components/project/copy";
import { Kliv, last } from "@/components/project/own/kliv";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("kliv");
const Art = ({ lang }: { lang: Locale }) => <Bars alt={words.bars[lang]} eager lang={lang} pause={[words.pause[lang], words.play[lang]]} sizes="(max-width: 599px) 78vw, (min-width: 900px) min(58vw, 131svh - 24vw - 90px), 60vw" />;
export default own("kliv", Kliv, last, { Art });
