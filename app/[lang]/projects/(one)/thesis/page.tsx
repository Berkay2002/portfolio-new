import { Tests } from "@/components/list/scenes/thesis";
import { last, Thesis } from "@/components/project/own/thesis";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("thesis");
const Art = ({ lang }: { lang: Locale }) => <Tests lang={lang} page />;
export default own("thesis", Thesis, last, { Art });
