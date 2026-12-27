import { Chatbot, last } from "@/components/project/own/municipality-chatbot";
import { about, own } from "@/components/project/page";

export const revalidate = 3600;
export const generateMetadata = about("municipality-chatbot");
export default own("municipality-chatbot", Chatbot, last);
