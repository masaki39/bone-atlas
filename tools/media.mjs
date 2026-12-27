// 症例ごとの素材 (スライドや Web ページに貼る画像と動画) を作る。サイトは /media/<症例>/<ファイル> で配る。
//   node tools/media.mjs DIST OUT [--workers 3] [id ...]
// DIST は pnpm site:build の出力。Playwright・sharp・ffmpeg が要る (sharp と Playwright は NODE_PATH から。ffmpeg の場所は FFMPEG でも渡せる)。1 症例につき次のファイルを OUT/<症例>/ に書く。
// id を省くと全症例 (SHARD=1/20 のように書くと、分けたうちの 1 つ)。
//   <段階>.png        背景つき 1920x1080 (段階は before・after・途中の割合。サイトの ?phase= と同じ)
//   <段階>-clear.png  背景を抜いたもの
//   all.png           すべての段階を名前つきで並べた 1 枚 1920x1080 (画面の「1 枚に並べる」と同じコードで描く)
//   animation.mp4     前から後までの動き 1280x720 (H.264、音なし)
// 骨の名前などの文字が入る症例は、日本語のものを <名前>.ja.<拡張子> として足す (文字がなければ英語と同じなので作らない)。all.png には段階の名前が入るので、日本語のものを必ず作る。
// ONLY=all とすると all.png だけを作る (新しい種類の画像を足したときに、ほかを描き直さずに済ませる)。
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import { chromium, openPage } from "./shot-page.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const FFMPEG = process.env.FFMPEG || "ffmpeg";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? def : args.splice(i, 2)[1];
};
const workers = Number(opt("workers", 3));
const [dist, out, ...chosen] = args;
/** 動画の 1 秒のコマ数、段階ごとに止めて見せる秒数、段階から段階へ動く秒数。止まる時刻は apps/demo/lib/media.ts がデータに書くので、同じにする */
const [FPS, HOLD, MOVE] = [25, 1.2, 2];
const SIZE = [960, 540];

/** 画面の中で使う道具。shot-page.mjs の window.shot と window.between を使う */
const setup = () => {
  const B = window.BoneAtlas;
  const CREDIT = "bone-atlas (https://bone-atlas.masaki39.net), CC BY 4.0 | 3D models: BodyParts3D, © The Database Center for Life Science, CC BY 4.0";
  const picture = (transparent) => {
    const canvas = window.viewer.capture(undefined, { transparent });
    const g = canvas.getContext("2d");
    const k = canvas.width / window.viewer.renderer.domElement.clientWidth;
    g.save();
    g.scale(k, k);
    g.font = "400 9px system-ui, sans-serif";
    g.textBaseline = "middle";
    const [w, h] = [g.measureText(CREDIT).width + 12, 15];
    const y = canvas.height / k - h;
    g.fillStyle = "rgba(0,0,0,.65)";
    g.fillRect(0, y, w, h);
    g.fillStyle = "#d5dae0";
    g.fillText(CREDIT, 6, y + h / 2);
    g.restore();
    return canvas;
  };
  window.phases = (id) => B.scenarioRecord(B.SCENARIO_BY_ID[id]).stages.map((s) => s.phase);
  window.ready = async () => {
    for (let i = 0; i < 200 && window.viewer.loading; i++) await new Promise((r) => setTimeout(r, 50));
  };
  window.still = async (id, stage, transparent) => {
    window.viewer.setPixelRatio(2);
    window.shot(id, stage);
    await window.ready();
    window.viewer.tick();
    return picture(transparent).toDataURL("image/png").split(",")[1];
  };
  window.sheet = async (id, lang) => {
    const s = B.scenarioRecord(B.SCENARIO_BY_ID[id]);
    window.shot(id, "before");
    const st = window.stages(id);
    const panels = s.stages.map((x, i) => {
      const label = (i && x.step ? x.step : x.label)[lang];
      return { label: s.classification || s.stages.length < 3 || !i ? label : `${i}. ${label}`, show: () => window.viewer.applyScene(st[i]) };
    });
    const canvas = await window.drawSheet(window.viewer, { title: s.name[lang], credit: CREDIT }, panels, { fitted: true });
    return canvas.toDataURL("image/png").split(",")[1];
  };
  window.frame = (id, move, t) => {
    const st = window.stages(id);
    window.viewer.seekScene(st[move], st[move + 1], t);
    return picture(false).toDataURL("image/jpeg", 0.95).split(",")[1];
  };
};

const browser = await chromium.launch();
const errors = [];
// 動画も同時に描いて機械が混むので、描くのが遅いだけでは失敗にしない (遅い症例は PR の Shots が見つける)
// 並べた 1 枚は、サイトの保存ボタンと同じコードで描く
const sheetCode = `${stripTypeScriptTypes(readFileSync(new URL("../apps/demo/lib/capture.ts", import.meta.url), "utf8"))}\nwindow.drawSheet = drawSheet;`;
const only = process.env.ONLY;
if (only && only !== "all") throw new Error(`ONLY=${only}`);
const open = async (lang) => {
  const page = await openPage(browser, dist, { lang, size: SIZE, errors, slow: 600_000 });
  await page.addScriptTag({ type: "module", content: sheetCode });
  await page.evaluate(setup);
  return page;
};
const pages = await Promise.all(Array.from({ length: workers }, async () => ({ en: await open("en"), ja: await open("ja") })));
const [shard, shards] = (process.env.SHARD ?? "1/1").split("/").map(Number);
const ids = chosen.length ? chosen : (await pages[0].en.evaluate(() => window.BoneAtlas.SCENARIOS.map((s) => s.id))).filter((_, i) => i % shards === shard - 1);

async function video(page, id, moves, file) {
  const ff = spawn(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] });
  const done = once(ff, "close");
  const write = async (b64, n = 1) => {
    const jpg = Buffer.from(b64, "base64");
    for (let i = 0; i < n; i++) if (!ff.stdin.write(jpg)) await once(ff.stdin, "drain");
  };
  await page.evaluate(async (id) => {
    window.viewer.setPixelRatio(4 / 3);
    window.shot(id, "before");
    await window.ready();
  }, id);
  await write(await page.evaluate((id) => window.frame(id, 0, 0), id), FPS * HOLD);
  for (let m = 0; m < moves; m++) {
    const n = FPS * MOVE;
    for (let i = 1; i < n; i++) await write(await page.evaluate(([id, m, t]) => window.frame(id, m, t), [id, m, i / n]));
    await write(await page.evaluate(([id, m]) => window.frame(id, m, 1), [id, m]), 1 + FPS * HOLD);
  }
  ff.stdin.end();
  const [code] = await done;
  if (code) throw new Error(`ffmpeg failed: ${id}`);
}

/** 色数を減らして 1/5 ほどにする。小さい所だけに使う色 (壊死した骨の紫など) が抜けると、灰色の点々が病変のように見えるので、元と大きく違う点が多いときは色数を減らしすぎない (3 割ほど大きくなる) */
const small = async (b64) => {
  const png = Buffer.from(b64, "base64");
  const reduced = (quality) => sharp(png).png({ palette: true, quality, effort: 7, dither: 0.6 }).toBuffer();
  const out = await reduced(90);
  const [a, b] = await Promise.all([png, out].map((x) => sharp(x).ensureAlpha().raw().toBuffer()));
  let off = 0;
  for (let k = 0; k < a.length; k += 4) if (a[k + 3] > 128 && Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])) > 24) off++;
  return off > a.length / 4 / 10000 ? reduced(100) : out;
};
const hash = (b64) => createHash("sha1").update(b64).digest("hex");
const queue = [...ids];
await Promise.all(
  pages.map(async (page) => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const start = Date.now();
      const dir = join(out, id);
      mkdirSync(dir, { recursive: true });
      for (const l of ["en", "ja"]) writeFileSync(join(dir, l === "en" ? "all.png" : "all.ja.png"), await small(await page[l].evaluate(([id, l]) => window.sheet(id, l), [id, l])));
      if (only) {
        console.log(id, `${((Date.now() - start) / 1000).toFixed(1)} s`);
        continue;
      }
      const phases = await page.en.evaluate((id) => window.phases(id), id);
      let words = false;
      for (const [i, phase] of phases.entries()) {
        for (const clear of [false, true]) {
          const name = `${phase}${clear ? "-clear" : ""}`;
          const [en, ja] = await Promise.all(["en", "ja"].map((l) => page[l].evaluate(([id, i, c]) => window.still(id, i, c), [id, i, clear])));
          writeFileSync(join(dir, `${name}.png`), await small(en));
          if (hash(en) === hash(ja)) continue;
          words = true;
          writeFileSync(join(dir, `${name}.ja.png`), await small(ja));
        }
      }
      await Promise.all([video(page.en, id, phases.length - 1, join(dir, "animation.mp4")), ...(words ? [video(page.ja, id, phases.length - 1, join(dir, "animation.ja.mp4"))] : [])]);
      console.log(id, `${((Date.now() - start) / 1000).toFixed(1)} s`);
    }
  }),
);
await browser.close();
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exitCode = 1;
}
