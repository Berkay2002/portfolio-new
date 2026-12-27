import { Square } from "@/components/list/scenes/albyradet";
import { words } from "@/components/project/copy";
import { Albyradet, last } from "@/components/project/own/albyradet";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("albyradet");
const Art = ({ lang }: { lang: Locale }) => <Square alt={words.square[lang]} eager pause={[words.pause[lang], words.play[lang]]} sizes="(max-width: 599px) 92vw, min(56vw, 86svh)" />;
export default own("albyradet", Albyradet, last, { Art });
