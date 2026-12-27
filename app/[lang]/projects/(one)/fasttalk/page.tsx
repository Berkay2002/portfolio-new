import { Talk } from "@/components/list/scenes/fasttalk";
import { Fasttalk, last } from "@/components/project/own/fasttalk";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("fasttalk");
const Art = ({ lang }: { lang: Locale }) => <Talk lang={lang} page />;
export default own("fasttalk", Fasttalk, last, { Art });
