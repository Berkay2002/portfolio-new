import { Finly, last } from "@/components/project/own/finly";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("finly");
export default own("finly", Finly, last);
