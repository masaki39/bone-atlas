// 症例ごとの共有用の画像 (1200x630) を apps/demo/public/og に作る。先に pnpm site:build。Playwright が要る。
//   node tools/og.mjs [id ...]   id を省くと、まだ画像のない症例だけ (--all ですべて)
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, openPage } from "./shot-page.mjs";

const args = process.argv.slice(2);
const every = args.includes("--all");
const picked = args.filter((a) => a !== "--all");
const out = fileURLToPath(new URL("../apps/demo/public/og/", import.meta.url));
mkdirSync(out, { recursive: true });
const file = (id) => join(out, `${id}.jpg`);

const browser = await chromium.launch();
const errors = [];
const dist = fileURLToPath(new URL("../apps/standalone/dist/", import.meta.url));
const pages = await Promise.all([0, 1, 2].map(() => openPage(browser, dist, { size: [1200, 630], errors })));
const all = await pages[0].evaluate(() => window.BoneAtlas.SCENARIOS.map((s) => s.id));
const unknown = picked.filter((id) => !all.includes(id));
if (unknown.length) throw new Error(`unknown scenario: ${unknown.join(", ")}`);
const ids = picked.length ? picked : all.filter((id) => every || !existsSync(file(id)));
let next = 0;
await Promise.all(
  pages.map(async (page) => {
    while (next < ids.length) {
      const id = ids[next++];
      await page.evaluate((id) => window.shot(id, "after"), id);
      await page.screenshot({ path: file(id), type: "jpeg", quality: 78 });
    }
  }),
);
await browser.close();
console.log(`wrote ${ids.length} image(s)`);
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exitCode = 1;
}
