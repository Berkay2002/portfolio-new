import { readdirSync } from "node:fs";

import { about, project } from "@/components/project/page";
import { projects } from "@/lib/data/portfolio-data";

// A project without a folder of its own here gets the plain page (story.tsx).
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => {
  const own = readdirSync("app/[lang]/projects/(one)");
  return projects.filter((p) => !own.includes(p.id)).map((p) => ({ id: p.id }));
};

type Props = { params: Promise<{ lang: string; id: string }> };
export const generateMetadata = async (props: Props) => about((await props.params).id)(props);
export default async function Plain(props: Props) {
  return project((await props.params).id)(props);
}
