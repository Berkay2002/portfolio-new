import "@/components/project/project.css";
import "@/components/project/own.css";
import "@/components/project/wide.css";
import "@/components/project/ends.css";

// What all project pages share. It stands here and not in the pages, so that it always comes before a page's own css: also when one goes from project to
// project, where the css of the pages one has seen stays and the new page's comes last. Yet between two rules of the same weight the shared one is to win,
// so in these three files everything stands inside html { }: that is the smallest step of weight there is.
export default function One({ children }: { children: React.ReactNode }) {
  return children;
}
