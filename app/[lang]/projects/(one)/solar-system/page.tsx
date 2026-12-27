import { last, Solar } from "@/components/project/own/solar-system";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("solar-system");
export default own("solar-system", Solar, last);
