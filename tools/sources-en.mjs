/**
 * 出典の記録 (docs/sources.md) の英訳 docs/sources.en.json を、いまの行にそろえる。
 *
 *   node tools/sources-en.mjs                 まだ英訳のない行を JSON で出し、なくなった行の英訳を消す
 *   node tools/sources-en.mjs <英訳.json>     出した JSON の en を埋めたものを取り込む
 */
import { readFile, writeFile } from "node:fs/promises";
import { parseReferences, referenceKey } from "../apps/demo/lib/references.ts";

const at = (p) => new URL(`../docs/${p}`, import.meta.url);
const rows = new Map();
for (const list of parseReferences(await readFile(at("sources.md"), "utf8")).values()) for (const { item, value, note } of list) rows.set(referenceKey({ item, value, note }), { item, value, note });
const before = JSON.parse(await readFile(at("sources.en.json"), "utf8").catch(() => "{}"));
if (process.argv[2]) for (const { en, ...ja } of JSON.parse(await readFile(process.argv[2], "utf8"))) if (en?.item) before[referenceKey(ja)] = en;

const out = [...rows.keys()].filter((k) => before[k]).map((k) => `${JSON.stringify(k)}: ${JSON.stringify(before[k])}`);
await writeFile(at("sources.en.json"), `{\n${out.join(",\n")}\n}\n`);
const missing = [...rows].filter(([k]) => !before[k]).map(([, ja]) => ({ ...ja, en: { item: "", value: "", note: "" } }));
console.error(`${rows.size} 行のうち ${out.length} 行に英訳がある`);
if (missing.length) console.log(JSON.stringify(missing, null, 1));
