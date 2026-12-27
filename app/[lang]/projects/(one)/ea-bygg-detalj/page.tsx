import { Eabygg, last } from "@/components/project/own/ea-bygg";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("ea-bygg-detalj");
export default own("ea-bygg-detalj", Eabygg, last);
