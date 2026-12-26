import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/**
 * Converts basic LaTeX environments to Markdown equivalents with KaTeX math
 *
 * This handles common LaTeX environments and converts them to a format
 * that can be processed by remark-rehype pipeline with math support
 */
export function preprocessLatex(latexContent: string): string {
  let content = latexContent;

  // Equations and tables are set aside while the text is converted, because the rules for text would break them.
  const kept: string[] = [];
  const keep = (block: string) => `\n\n@@${kept.push(block) - 1}@@\n\n`;
  content = content.replace(/\\begin\{equation\}([\s\S]*?)\\end\{equation\}/g, (_, math: string) => keep(`$$\n${math.trim()}\n$$`));
  content = content.replace(/\\begin\{tabular\}\{[^}]+\}([\s\S]*?)\\end\{tabular\}/g, (_, table: string) => {
    const rows = table.replace(/\\hline/g, "").split("\\\\").filter((row) => row.trim());
    const html = rows.map((row, i) => {
      const cells = row.split("&").map((cell) => cell.trim().replace(/\\textbf\{([^}]+)\}/g, "$1"));
      return `<tr>${cells.map((cell) => (i ? `<td>${cell}</td>` : `<th scope="col">${cell}</th>`)).join("")}</tr>`;
    });
    return keep(`<table>${html.join("")}</table>`);
  });

  // Handle LaTeX newlines and paragraphs
  content = content.replace(/\\\\/g, "<br/>");
  content = content.replace(/\\par/g, "\n\n");

  // Convert \subsection{title} to markdown heading
  content = content.replace(/\\subsection\{([^}]+)\}/g, "\n\n### $1\n\n");

  // Convert \section{title} to markdown heading
  content = content.replace(/\\section\{([^}]+)\}/g, "\n\n## $1\n\n");

  // Handle LaTeX itemize environment
  content = content.replace(
    /\\begin\{itemize\}([\s\S]*?)\\end\{itemize\}/g,
    (_, items) =>
      "\n" +
      items
        .split("\\item")
        .filter((item: string) => item.trim())
        .map((item: string) => `* ${item.trim()}`)
        .join("\n") +
      "\n"
  );

  // Handle LaTeX enumerate environment
  content = content.replace(
    /\\begin\{enumerate\}([\s\S]*?)\\end\{enumerate\}/g,
    (_, items) => {
      let i = 1;
      return (
        "\n" +
        items
          .split("\\item")
          .filter((item: string) => item.trim())
          .map((item: string) => `${i++}. ${item.trim()}`)
          .join("\n") +
        "\n"
      );
    }
  );

  // Convert \textbf{text} to markdown bold
  content = content.replace(/\\textbf\{([^}]+)\}/g, "**$1**");

  // Convert \textit{text} to markdown italic
  content = content.replace(/\\textit\{([^}]+)\}/g, "*$1*");

  // Convert \vec{x} to $\vec{x}$ (vector notation)
  content = content.replace(/([^$])\\vec\{([^}]+)\}/g, "$1$\\vec{$2}$");

  // Handle inline math by ensuring proper spacing
  // But don't double-convert already converted math
  content = content.replace(/([^$])(\$[^$\n]+\$)([^$])/g, "$1 $2 $3");

  // Convert \texttt{text} to markdown code
  content = content.replace(/\\texttt\{([^}]+)\}/g, "`$1`");

  // Handle LaTeX urls
  content = content.replace(/\\url\{([^}]+)\}/g, "<$1>");

  // Convert LaTeX hyperref links
  content = content.replace(/\\href\{([^}]+)\}\{([^}]+)\}/g, "[$2]($1)");

  // Convert \emph{text} to markdown emphasis
  content = content.replace(/\\emph\{([^}]+)\}/g, "*$1*");

  // Convert LaTeX quote environments to blockquotes
  content = content.replace(
    /\\begin\{quote\}([\s\S]*?)\\end\{quote\}/g,
    (_, text) =>
      text
        .split("\n")
        .map((line: string) => `> ${line}`)
        .join("\n")
  );

  // Add a newline before each paragraph if not already there
  content = content.replace(/([^\n])\n([^\n])/g, "$1\n\n$2");

  // Remove double spaces
  content = content.replace(/ {2,}/g, " ");

  return content.replace(/ *@@(\d+)@@/g, (_, i) => kept[Number(i)]!);
}

// Paper text (LaTeX-flavoured markdown) to HTML with KaTeX math. Runs on the server when a paper page is
// built, so the text is in the HTML and none of this ships to the browser.
export async function renderLatex(content: string): Promise<string> {
  const html = await unified()
    .use(remarkParse)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeKatex, { strict: false, trust: true })
    .use(rehypeRaw)
    .use(rehypeStringify)
    .process(preprocessLatex(content));
  return String(html);
}
