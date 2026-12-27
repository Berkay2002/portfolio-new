import { Crown, last } from "@/components/project/own/crown";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("fractured-crown");
export default own("fractured-crown", Crown, last);
