// 前 → 後の動きの中で、画面が一気に変わる所を探す。先に pnpm site:build で dist を作っておく。
//   node tools/anim-jumps.mjs [--top 40] [--limit 3] [--json FILE] [id ...]
// 動きを細かい刻みで止めて描き、となりのコマとの差 (色が大きく変わった画素の割合 %) を測る。
// 1 刻みの差のいちばん大きいものが、ほかの刻みの中央値を引いて limit % を超えるものを、大きい順に並べる。Playwright が要る。
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, openPage } from "./shot-page.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? def : args.splice(i, 2)[1];
};
const [top, limit, json, workers] = [Number(opt("top", 40)), Number(opt("limit", 3)), opt("json", ""), Number(opt("workers", 4))];
const dist = fileURLToPath(new URL("../apps/standalone/dist/", import.meta.url));
const browser = await chromium.launch();
const errors = [];
const pages = await Promise.all(Array.from({ length: workers }, () => openPage(browser, dist, { size: [300, 240], errors })));
const ids = args.length ? args : await pages[0].evaluate(() => window.BoneAtlas.SCENARIOS.map((s) => s.id));
const rows = [];
let next = 0;
await Promise.all(
  pages.map(async (page) => {
    while (next < ids.length) {
      const id = ids[next++];
      rows.push(...(await page.evaluate((id) => window.jumps(id), id)).map((r) => ({ id, ...r })));
    }
  }),
);
await browser.close();
rows.sort((a, b) => b.jump - a.jump);
if (json) writeFileSync(json, JSON.stringify(rows));
const bad = rows.filter((r) => r.jump > limit);
for (const r of bad.slice(0, top)) console.log(`${r.jump.toFixed(1).padStart(5)} %  ${r.id} ${r.move} (${r.at})`);
console.log(`${bad.length} / ${rows.length} moves jump by more than ${limit} %`);
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exitCode = 1;
}
