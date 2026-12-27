/**
 * 出典 (docs/sources.md の PMC の番号) の書誌情報を apps/demo/lib/citations.json に集める。
 *
 *   node tools/citations.mjs         まだない番号だけを取りに行く (出典を足したとき)
 *   node tools/citations.mjs --all   すべて取り直す (撤回された論文が増えていないかも分かる)
 *
 * 元は PMC の公開データ (pmc-oa-opendata)。そこにない論文は、手で書いた題名だけを残す。
 */
import { readFile, writeFile } from "node:fs/promises";

const BASE = "https://pmc-oa-opendata.s3.amazonaws.com";
const OUT = new URL("../apps/demo/lib/citations.json", import.meta.url);
const all = process.argv.includes("--all");

const markdown = await readFile(new URL("../docs/sources.md", import.meta.url), "utf8");
const ids = [...new Set([...markdown.matchAll(/\]\([^)\s]*\/(PMC\d+)/g)].map((m) => m[1]))].sort((a, b) => a.slice(3) - b.slice(3));
const before = JSON.parse(await readFile(OUT, "utf8").catch(() => "{}"));

async function get(url, headers) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { headers });
      if (res.status === 403 || res.status === 404) return null;
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      return await res.text();
    } catch (e) {
      if (i >= 5) throw e;
      await new Promise((done) => setTimeout(done, 500 * 2 ** i));
    }
  }
}

const plain = (s) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** はじめの 3 人と et al. */
function authors(xml) {
  const names = [];
  for (const [, c] of xml.matchAll(/<contrib\b[^>]*contrib-type="author"[^>]*>([\s\S]*?)<\/contrib>/g)) {
    const surname = /<surname[^>]*>([\s\S]*?)<\/surname>/.exec(c)?.[1];
    const given = /<given-names([^>]*)>([\s\S]*?)<\/given-names>/.exec(c);
    if (surname) {
      const initials = /initials="([^"]*)"/.exec(given?.[1] ?? "")?.[1] ?? plain(given?.[2] ?? "").split(/[\s.-]+/).map((x) => x[0] ?? "").join("");
      names.push(`${plain(surname)} ${initials}`.trim());
    } else {
      const group = /<collab[^>]*>([\s\S]*?)<\/collab>/.exec(c)?.[1];
      if (group) names.push(plain(group));
    }
  }
  return names.length > 3 ? `${names.slice(0, 3).join(", ")}, et al` : names.join(", ");
}

async function look(id) {
  let version = 0;
  let meta = null;
  for (let v = 1; v <= 8; v++) {
    const text = await get(`${BASE}/${id}.${v}/${id}.${v}.json`);
    if (text) [version, meta] = [v, JSON.parse(text)];
    else if (meta || v >= 5) break;
  }
  if (!meta) return null;
  const xml = (await get(`${BASE}/${id}.${version}/${id}.${version}.xml`, { range: "bytes=0-60000" })) ?? "";
  return {
    authors: authors(xml),
    title: plain(meta.title).replace(/\.$/, ""),
    journal: plain(meta.citation).replace(/\s*doi:.*$/, "").replace(/\.$/, ""),
    ...(meta.doi && { doi: meta.doi }),
    ...(meta.is_retracted && { retracted: true }),
  };
}

const todo = ids.filter((id) => all || !before[id]);
const found = {};
const queue = [...todo];
await Promise.all(Array.from({ length: 16 }, async () => {
  for (let id; (id = queue.shift()); ) found[id] = await look(id);
}));

const out = Object.fromEntries(ids.map((id) => [id, found[id] ?? before[id]]).filter(([, v]) => v));
await writeFile(OUT, `{\n${Object.entries(out).map(([id, v]) => `${JSON.stringify(id)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
const missing = ids.filter((id) => !out[id]);
const retracted = Object.keys(out).filter((id) => out[id].retracted);
console.log(`${ids.length} 本のうち ${Object.keys(out).length} 本 (新しく調べた ${todo.length} 本)`);
if (missing.length) console.log(`公開データにないもの (題名を手で書く): ${missing.join(" ")}`);
if (retracted.length) {
  console.log(`撤回された論文: ${retracted.join(" ")}`);
  process.exitCode = 1;
}
