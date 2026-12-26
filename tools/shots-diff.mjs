// main と PR で全シナリオを描き比べ、見た目が変わったものだけを画像にする (.github/workflows/shots.yml が使う)。
//   node tools/shots-diff.mjs BASE_DIST HEAD_DIST OUT
// SHARD=1/3 のように書くと、症例を 3 つに分けた 1 つ目だけを描く (何台かで手分けする)。
// STAGES=all と書くと、前と後だけでなく途中の段階も比べ、名前と段階の文字が変わった症例も挙げる (並べた 1 枚 all.png に入るため。.github/workflows/media.yml が使う)。
// OUT に <id>.png (上が main、下が PR。左が前、右が後) と summary.json ({ changed, added, removed, shown }) を書く。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";
import { chromium, openPage } from "./shot-page.mjs";

const [base, head, out] = process.argv.slice(2);
const SIZE = [420, 345];
const [shard, shards] = (process.env.SHARD ?? "1/1").split("/").map(Number);
/** 画像にする件数の上限 (残りは名前だけを書く) */
const MAX = 12;
/** 違うとみなす画素の割合。描画のわずかな揺れを拾わないようにする */
const SHARE = 0.0005;
const WORKERS = Math.max(2, Math.min(4, cpus().length));
mkdirSync(out, { recursive: true });

/** 描くのに使うファイルが main とまったく同じなら (サイトや文書だけの変更)、絵も同じなので描かない */
if (["data.js", "bone-atlas.standalone.js"].every((f) => readFileSync(join(base, f)).equals(readFileSync(join(head, f))))) {
  const summary = { changed: [], added: [], removed: [], shown: [], errors: [] };
  writeFileSync(join(out, "summary.json"), JSON.stringify(summary, null, 2));
  console.log("same build, nothing to draw");
  process.exit(0);
}

const browser = await chromium.launch();
const errors = [];
const pairs = await Promise.all(Array.from({ length: WORKERS }, async () => ({ base: await openPage(browser, base, { size: SIZE }), head: await openPage(browser, head, { size: SIZE, errors }) })));
const list = (page) => page.evaluate(() => window.BoneAtlas.SCENARIOS.map((s) => s.id));
const [old, all] = await Promise.all([list(pairs[0].base), list(pairs[0].head)]);
const now = all.filter((_, i) => i % shards === shard - 1);
const shoot = async (page, id) => {
  const img = [];
  for (const phase of process.env.STAGES === "all" ? await page.evaluate((id) => window.stages(id).map((_, i) => i), id) : ["before", "after"]) {
    await page.evaluate(([id, p]) => window.shot(id, p), [id, phase]);
    // CPU で描くので、混み合うと既定の 30 秒を超えることがある
    img.push((await page.screenshot({ timeout: 120_000 })).toString("base64"));
  }
  return img;
};

/** 並べた 1 枚に入る文字 (英日の名前と段階)。STAGES=all のときだけ比べる */
const words = (page, id) =>
  page.evaluate((id) => {
    const s = window.BoneAtlas.scenarioRecord(window.BoneAtlas.SCENARIO_BY_ID[id]);
    return JSON.stringify([s.name, s.classification, s.stages]);
  }, id);
const reworded = async (pair, id) => process.env.STAGES === "all" && (await words(pair.base, id)) !== (await words(pair.head, id));

const sheet = await browser.newPage({ viewport: { width: SIZE[0] * 2, height: SIZE[1] * 2 } });
await sheet.evaluate(() => {
  const pixels = async (b64) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const c = new OffscreenCanvas(bmp.width, bmp.height).getContext("2d");
    c.drawImage(bmp, 0, 0);
    return c.getImageData(0, 0, bmp.width, bmp.height).data;
  };
  window.share = async (a, b) => {
    const [p, q] = await Promise.all([pixels(a), pixels(b)]);
    let n = 0;
    for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 60) n++;
    return n / (p.length / 4);
  };
});

const found = new Map();
const queue = [...now];
await Promise.all(
  pairs.map(async (pair) => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const [b, a] = await Promise.all([old.includes(id) ? shoot(pair.base, id) : null, shoot(pair.head, id)]);
      if (b) {
        const d = b.length !== a.length ? [1] : await Promise.all(a.map((_, i) => (b[i] === a[i] ? 0 : sheet.evaluate(([x, y]) => window.share(x, y), [b[i], a[i]]))));
        if (Math.max(...d) < SHARE && !(await reworded(pair, id))) continue;
      }
      found.set(id, [b, a]);
    }
  }),
);

const ids = now.filter((id) => found.has(id));
// 新しいものを先に見せる
const order = [...ids.filter((id) => !old.includes(id)), ...ids.filter((id) => old.includes(id))];
for (const id of order.slice(0, MAX)) {
  const rows = [["main", found.get(id)[0]], ["PR", found.get(id)[1]]].filter(([, img]) => img);
  await sheet.setViewportSize({ width: SIZE[0] * 2, height: SIZE[1] * rows.length });
  await sheet.setContent(
    `<style>body{margin:0;background:#000;font:600 15px sans-serif;color:#fff}div{position:relative;height:${SIZE[1]}px;white-space:nowrap;font-size:0}b{position:absolute;left:8px;top:6px;font-size:15px}</style>${rows
      .map(([name, img]) => `<div>${img.map((x) => `<img src="data:image/png;base64,${x}">`).join("")}<b>${name}</b></div>`)
      .join("")}`,
  );
  await sheet.screenshot({ path: join(out, `${id}.png`) });
}
await browser.close();
const summary = { changed: ids.filter((id) => old.includes(id)), added: ids.filter((id) => !old.includes(id)), removed: shard === 1 ? old.filter((id) => !all.includes(id)) : [], shown: order.slice(0, MAX), errors: [...new Set(errors)] };
writeFileSync(join(out, "summary.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary));
if (errors.length) process.exitCode = 1;
