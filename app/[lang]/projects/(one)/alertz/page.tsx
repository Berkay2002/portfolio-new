import { Alertz, last } from "@/components/project/own/alertz";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("alertz");
export default own("alertz", Alertz, last);
