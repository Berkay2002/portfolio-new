import { Inkwell, last } from "@/components/project/own/inkwell";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("inkwell");
export default own("inkwell", Inkwell, last);
