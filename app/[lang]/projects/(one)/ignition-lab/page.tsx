import { Ignition, last } from "@/components/project/own/ignition-lab";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("ignition-lab");
export default own("ignition-lab", Ignition, last);
