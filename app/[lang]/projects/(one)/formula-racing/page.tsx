import { Formula, last } from "@/components/project/own/formula";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("formula-racing");
export default own("formula-racing", Formula, last);
