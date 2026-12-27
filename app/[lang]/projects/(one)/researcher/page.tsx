import { last, Syngraph } from "@/components/project/own/syngraph";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("researcher");
export default own("researcher", Syngraph, last);
