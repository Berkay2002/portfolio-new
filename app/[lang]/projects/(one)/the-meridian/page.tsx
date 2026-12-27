import { last, Meridian, MeridianEnd } from "@/components/project/own/meridian";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("the-meridian");
export default own("the-meridian", MeridianEnd, last, { First: Meridian }); // its first screen is the beginning of the whole page's flight
