import { Animatch, last } from "@/components/project/own/animatch";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("animatch");
export default own("animatch", Animatch, last);
