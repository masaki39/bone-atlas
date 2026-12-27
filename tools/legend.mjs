// 症例ごとに、どの部品をどの色で描いているかを集めて packages/core/src/legendColors.ts を作り直す (名前は legend.ts が決める)。
//   pnpm site:build && pnpm legend            全症例 (数分)。シナリオの部品や色を変えたとき
//   pnpm legend <id> ...                      その症例だけを集め直す
//   node tools/legend.mjs --check [id ...]    書かずに、古くなっていれば失敗にする (SHARD=1/3 で手分けできる)
import { readFileSync, writeFileSync } from "node:fs";
import { chromium, openPage } from "./shot-page.mjs";

const args = process.argv.slice(2);
const check = args.includes("--check");
const chosen = args.filter((a) => !a.startsWith("--"));
const file = new URL("../packages/core/src/legendColors.ts", import.meta.url);
/** 元の骨の色と、金属 (インプラントは見れば分かるので挙げない) */
const PLAIN = new Set(["e9dfc9", "a9b4be", "929da8", "c4ccd4", "b8c4d0", "5b6672", "5c6670"]);
const WORKERS = 4;

const browser = await chromium.launch();
const errors = [];
const dist = new URL("../apps/standalone/dist", import.meta.url).pathname;
const pages = await Promise.all(Array.from({ length: WORKERS }, () => openPage(browser, dist, { errors, slow: 600_000, size: [64, 48] })));
const all = await pages[0].evaluate(() => window.BoneAtlas.SCENARIOS.map((s) => s.id));
for (const id of chosen) if (!all.includes(id)) throw new Error(`no such case: ${id}`);
const [shard, shards] = (process.env.SHARD ?? "1/1").split("/").map(Number);
const queue = (chosen.length ? chosen : all).filter((_, i) => i % shards === shard - 1);
const found = {};
await Promise.all(
  pages.map(async (page) => {
    for (let id = queue.shift(); id; id = queue.shift())
      found[id] = await page.evaluate(async (id) => {
        const v = window.viewer;
        const out = new Set();
        window.shot(id, "before");
        for (let i = 0; i < 400 && v.loading; i++) await new Promise((r) => setTimeout(r, 25));
        for (const stage of window.stages(id)) {
          v.applyScene(stage);
          for (const x of v.drawnColors()) out.add(x);
        }
        return [...out];
      }, id);
  }),
);

// 名前のない組は、legend.ts に書き足すか、色を説明しなくてよいものとしてここで外す
const isPlain = (x) => PLAIN.has(x.split(":")[1]) || /^(arrow|graf-baseline)/.test(x);
const nameless = {};
const lines = await pages[0].evaluate(
  (found) => Object.fromEntries(Object.entries(found).map(([id, keys]) => [id, keys.map((k) => [k, !!window.BoneAtlas.legendName(id, ...k.split(":"), !!window.BoneAtlas.SCENARIO_BY_ID[id].classification)])])),
  Object.fromEntries(Object.entries(found).map(([id, keys]) => [id, keys.filter((k) => !isPlain(k))])),
);
await browser.close();
for (const [id, keys] of Object.entries(lines)) for (const [k, named] of keys) if (!named) (nameless[k] ??= []).push(id);
for (const [k, ids] of Object.entries(nameless)) console.error(`no name for ${k} (${ids.slice(0, 3).join(", ")})`);

const old = Object.fromEntries([...readFileSync(file, "utf8").matchAll(/^ {2}"(.+)": "(.*)",$/gm)].map((m) => [m[1], m[2]]));
const next = Object.fromEntries(Object.entries(lines).map(([id, keys]) => [id, keys.map(([k]) => k).join(" ")]));
const changed = Object.keys(next).filter((id) => next[id] !== (old[id] ?? ""));
if (errors.length) console.error(errors.slice(0, 3).join("\n"));
if (check) {
  if (changed.length) console.error(`packages/core/src/legendColors.ts is out of date: pnpm site:build && pnpm legend ${changed.join(" ")}`);
} else {
  const merged = { ...old, ...next };
  const rows = all.filter((id) => merged[id]).map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(merged[id])},`);
  writeFileSync(file, `// 生成物 (\`pnpm legend\`)。手で直さない。症例ごとの「部品:色」。名前は legend.ts が決める。\nexport const LEGEND_COLORS: Record<string, string> = {\n${rows.join("\n")}\n};\n`);
}
console.log(`${Object.keys(next).length} cases, ${changed.length} changed`);
if (errors.length || Object.keys(nameless).length || (check && changed.length)) process.exitCode = 1;
