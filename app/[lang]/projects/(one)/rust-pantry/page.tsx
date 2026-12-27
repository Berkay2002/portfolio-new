import { last, Pantry } from "@/components/project/own/rust-pantry";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("rust-pantry");
export default own("rust-pantry", Pantry, last);
