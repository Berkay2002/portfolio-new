import { last, Stackkit } from "@/components/project/own/stackkit";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("stackkit");
export default own("stackkit", Stackkit, last);
