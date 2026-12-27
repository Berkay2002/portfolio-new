import { last, Vokko } from "@/components/project/own/vokko";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("vokko");
export default own("vokko", Vokko, last);
