import { paint } from "@/lib/site/fields";

// Paints the page behind everything, also what the browser shows around it. Rendered in place, so it leaves with the page.
export function Colours({ look }: { look: Parameters<typeof paint>[0] }) {
  const css = Object.entries(paint(look)).map(([k, v]) => `${k}:${v}`).join(";");
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `:root{${css}}` }} />
      <meta content={look.field} name="theme-color" />
    </>
  );
}
