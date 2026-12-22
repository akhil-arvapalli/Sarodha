// Turns the Markdown references in docs/ into PDFs: `npm run docs:pdf`.
//
// Uses the Edge already on the machine (through Playwright) to print, and a
// small converter below for the subset of Markdown those files use: headings,
// paragraphs, lists, tables, rules, bold, inline code and fenced blocks.
// Mermaid diagrams are printed as their source text.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const files = process.argv.slice(2).length ? process.argv.slice(2) : ["docs/site-reference.md", "docs/system-design.md"];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\s][^*]*)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

function toHtml(md) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const body = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) body.push(lines[i]);
      i++;
      out.push(`<pre>${esc(body.join("\n"))}</pre>`);
    } else if (/^#{1,4} /.test(line)) {
      const level = line.match(/^#+/)[0].length;
      out.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`);
      i++;
    } else if (/^---+\s*$/.test(line)) {
      out.push("<hr>");
      i++;
    } else if (/^\|/.test(line) && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? "")) {
      const head = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && /^\|/.test(lines[i]); i++) rows.push(cells(lines[i]));
      out.push(
        `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>` +
          rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("") +
          "</tbody></table>",
      );
    } else if (/^(\s*)([-*]|\d+\.) /.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && (/^(\s*)([-*]|\d+\.) /.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        if (/^(\s*)([-*]|\d+\.) /.test(lines[i])) items.push(lines[i].replace(/^(\s*)([-*]|\d+\.) /, ""));
        else items[items.length - 1] += " " + lines[i].trim();
        i++;
      }
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
    } else if (line.trim() === "") {
      i++;
    } else {
      const para = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,4} |```|\||---+\s*$|(\s*)([-*]|\d+\.) )/.test(lines[i])) {
        para.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${inline(para.join(" "))}</p>`);
    }
  }
  return out.join("\n");
}

const css = `
  @page { size: A4; margin: 18mm 16mm 20mm; }
  body { font: 10.5pt/1.5 "Segoe UI", system-ui, sans-serif; color: #10261b; }
  h1 { font: 700 24pt/1.15 Georgia, serif; margin: 0 0 6pt; }
  h2 { font: 700 15pt/1.2 Georgia, serif; margin: 20pt 0 6pt; padding-top: 8pt; border-top: 1.5pt solid #10261b; break-after: avoid; }
  h3 { font: 700 11.5pt/1.3 "Segoe UI", sans-serif; margin: 14pt 0 4pt; break-after: avoid; }
  p, li { margin: 0 0 5pt; }
  ul, ol { margin: 0 0 8pt; padding-left: 16pt; }
  hr { display: none; }
  code { font: 9pt Consolas, monospace; background: #e7eddb; padding: 0.5pt 3pt; border-radius: 3pt; }
  pre { font: 8.5pt/1.4 Consolas, monospace; background: #f4f7ec; border: 0.75pt solid #d9e1ca; padding: 7pt; border-radius: 4pt; white-space: pre-wrap; break-inside: avoid; }
  table { border-collapse: collapse; width: 100%; margin: 4pt 0 10pt; font-size: 9.5pt; }
  th { text-align: left; background: #10261b; color: #fffbee; padding: 4pt 6pt; }
  td { padding: 4pt 6pt; border-bottom: 0.75pt solid #d9e1ca; vertical-align: top; }
  tr { break-inside: avoid; }
`;

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
for (const file of files) {
  const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>${toHtml(readFileSync(file, "utf8"))}`;
  await page.setContent(html);
  const pdf = file.replace(/\.md$/, ".pdf");
  await page.pdf({
    path: pdf,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="width:100%;font:8pt Segoe UI,sans-serif;color:#5a6c5d;text-align:center">Sarodha · <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
  console.log("wrote", resolve(pdf));
}
await browser.close();
