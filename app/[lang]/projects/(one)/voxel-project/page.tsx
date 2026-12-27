import { VoxelWorld } from "@/components/list/scenes/voxel-project";
import { words } from "@/components/project/copy";
import { last, Voxel } from "@/components/project/own/voxel-project";
import { about, own } from "@/components/project/page";
import type { Locale } from "@/types";

export const revalidate = 3600;
export const generateMetadata = about("voxel-project");
const Art = ({ lang }: { lang: Locale }) => <VoxelWorld alt={words.world[lang]} eager pause={[words.pause[lang], words.play[lang]]} sizes="(max-width: 599px) 84vw, 80svh" />;
export default own("voxel-project", Voxel, last, { Art });
