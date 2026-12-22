// シナリオの前 / 後を並べた画像を作る (見た目の確認用)。先に pnpm site:build で dist を作っておく。
//   node tools/shots.mjs [--out DIR] [--view left,posterior] [--lang ja] [--per 6] [id ...]
// id を省くと全シナリオ。Playwright が要る (依存には入れていない)。出力は sheet-*.png (1 枚に --per 件)。
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? def : args.splice(i, 2)[1];
};
const out = resolve(opt("out", "apps/standalone/dist/shots"));
const views = opt("view", "")?.split(",").filter(Boolean);
const lang = opt("lang", "en");
const per = Number(opt("per", 6));
const workers = Number(opt("workers", 3));
const [W, H] = opt("size", "560x460").split("x").map(Number);
mkdirSync(out, { recursive: true });

const dist = fileURLToPath(new URL("../apps/standalone/dist/", import.meta.url));
const browser = await chromium.launch();
const errors = [];

async function openPage() {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const f of ["data.js", "bone-atlas.standalone.js"]) await page.addScriptTag({ path: join(dist, f) });
  await page.evaluate(async (lang) => {
    document.body.innerHTML = '<div id="v" style="position:fixed;inset:0"></div>';
    const B = window.BoneAtlas, D = window.BONE_ATLAS_DATA;
    const v = new B.AtlasViewer(document.getElementById("v"), { background: 0x16131b, locale: lang });
    v.renderer.setAnimationLoop(null);
    await v.load(B.createAtlas(D.manifest, D.models, D.overrides));
    window.shot = (id, phase, view) => {
      const s = B.SCENARIO_BY_ID[id];
      const lateral = (s.view === "left" || s.view === "right") && s.groups.includes("pelvis");
      for (const b of v.loadedBones) v.setBoneVisible(b, s.groups.includes(v.atlas.bone(b).group) && !s.hidden?.includes(b));
      v.applyScene(s.before);
      v.setSection(s.section ? v.landmarkWorld(s.section.landmark)[1] + (s.section.offset ?? 0) : null, { fill: s.section?.fill });
      v.setView(view ?? s.view);
      v.frame(s.focus ?? v.loadedBones.filter((b) => v.isBoneVisible(b) && !b.startsWith("femur")), s.focus ? 1.25 : 1.05);
      const spec = s[phase];
      v.applyScene(lateral ? { ...spec, ghost: [...(spec.ghost ?? []), "hip_R", "hip_L"] } : spec);
      v.tick();
      v.tick();
    };
  }, lang);
  return page;
}

const pages = await Promise.all(Array.from({ length: workers }, openPage));
const all = await pages[0].evaluate(() => window.BoneAtlas.SCENARIOS.map((s) => s.id));
const ids = args.length ? args : all;
const unknown = ids.filter((id) => !all.includes(id));
if (unknown.length) throw new Error(`unknown scenario: ${unknown.join(", ")}`);
const jobs = ids.flatMap((id) => (views.length ? views : [undefined]).map((view) => ({ id, view })));
let next = 0;
await Promise.all(
  pages.map(async (page) => {
    while (next < jobs.length) {
      const j = jobs[next++];
      j.img = [];
      for (const phase of ["before", "after"]) {
        await page.evaluate(([id, p, v]) => window.shot(id, p, v), [j.id, phase, j.view]);
        j.img.push((await page.screenshot()).toString("base64"));
      }
    }
  }),
);

const sheet = await browser.newPage({ viewport: { width: W * 4, height: 600 } });
for (let i = 0; i * per < jobs.length; i++) {
  const cells = jobs.slice(i * per, (i + 1) * per).map(
    (j) => `<figure><figcaption>${j.id}${j.view ? ` (${j.view})` : ""}</figcaption>${j.img.map((b) => `<img src="data:image/png;base64,${b}">`).join("")}</figure>`,
  );
  await sheet.setContent(
    `<style>body{margin:0;background:#000;color:#fff;font:20px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:6px}figure{margin:0}img{width:50%;display:inline-block;vertical-align:top}</style>${cells.join("")}`,
  );
  const file = join(out, `sheet-${String(i + 1).padStart(2, "0")}.png`);
  await sheet.screenshot({ path: file, fullPage: true });
  console.log(file, jobs.slice(i * per, (i + 1) * per).map((j) => j.id).join(" "));
}
await browser.close();
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exitCode = 1;
}
