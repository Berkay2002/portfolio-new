import { Terms } from "@/components/list/scenes/litheplan";
import { last, Litheplan } from "@/components/project/own/litheplan";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("litheplan");
const Art = ({ lang }: { lang: Locale }) => <Terms lang={lang} page />;
export default own("litheplan", Litheplan, last, { Art });
