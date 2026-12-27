import { last, Oversee } from "@/components/project/own/oversee";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("oversee");
export default own("oversee", Oversee, last);
