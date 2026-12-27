import { last, Upstage } from "@/components/project/own/upstage";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("statsforspotify");
export default own("statsforspotify", Upstage, last);
