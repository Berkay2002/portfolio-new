// On a screen much wider than it is high, 1vw in our styles is a hundredth of a column in its middle, not of the screen (--vw in app/site.css), so
// everything keeps the size it has on a laptop. svw are still the screen, for what should run from edge to edge.
const column = () => ({
  postcssPlugin: "column",
  Declaration(d) {
    if (!d.value.includes("vw") || d.prop === "--vw") return;
    const value = d.value.replace(/(?<![\w.#-])(-?(?:\d*\.)?\d+)vw\b/g, "calc($1 * var(--vw))");
    if (value !== d.value) d.value = value;
  },
});
column.postcss = true;
export default { plugins: [column()] };
