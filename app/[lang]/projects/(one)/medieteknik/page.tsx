import { last, Medieteknik } from "@/components/project/own/medieteknik";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("medieteknik");
export default own("medieteknik", Medieteknik, last);
