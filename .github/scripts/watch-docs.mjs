// Compara o texto das páginas oficiais com o baseline em .github/docs-watch.json.
// Uso: node watch-docs.mjs            -> imprime JSON com as páginas que mudaram
//      node watch-docs.mjs --update   -> regrava o baseline com os hashes atuais
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../docs-watch.json", import.meta.url);
const pages = JSON.parse(await readFile(file, "utf8"));

const normalize = (html) =>
  html
    .replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<input[^>]*__(VIEWSTATE|EVENTVALIDATION)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const changed = [];
for (const page of pages) {
  const res = await fetch(page.url, { headers: { "user-agent": "pgdas-docs-watch" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${page.url}`);
  const hash = createHash("sha256").update(normalize(await res.text())).digest("hex");
  if (hash !== page.sha256) changed.push({ ...page, previous: page.sha256, sha256: hash });
  page.sha256 = hash;
}

if (process.argv.includes("--update")) {
  await writeFile(file, JSON.stringify(pages, null, 2) + "\n");
}
console.log(JSON.stringify(changed));
