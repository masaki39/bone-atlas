// シナリオを 1 枚ずつ描く画面 (tools/shots.mjs と tools/shots-diff.mjs が使う)。Playwright は依存に入れていないので、NODE_PATH か手元のものを使う。
import { createRequire } from "node:module";
import { join } from "node:path";

export const { chromium } = createRequire(import.meta.url)("playwright");

/** 1 枚を組み立てる時間の上限 (ms)。ふだんは 0.5 秒以内で、混み合う CI で最初の 1 枚を描くときでも十数秒までの見込み。超えるなら、開いた人の画面が固まる */
const SLOW = 25_000;

/** dist: apps/standalone/dist の場所。戻り値の画面では window.shot(id, "before" | "after", view?) が使える。 */
export async function openPage(browser, dist, { lang = "en", size: [W, H] = [560, 460], errors = [] } = {}) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const f of ["data.js", "bone-atlas.standalone.js"]) await page.addScriptTag({ path: join(dist, f) });
  await page.evaluate(async ([lang, SLOW]) => {
    document.body.innerHTML = '<div id="v" style="position:fixed;inset:0"></div>';
    const B = window.BoneAtlas, D = window.BONE_ATLAS_DATA;
    const v = new B.AtlasViewer(document.getElementById("v"), { background: 0x16131b, locale: lang });
    await v.load(B.createAtlas(D.manifest, D.models, D.overrides));
    // 画像の比較では main 側のビルドも描く。displayScenario がないビルドでは、側面像の寛骨を半透明にする (前の決め方)
    const display = B.displayScenario ?? ((s) => {
      if (!["left", "right"].includes(s.view) || !s.groups.includes("pelvis")) return s;
      const see = (x) => ({ ...x, ghost: [...(x.ghost ?? []), "hip_R", "hip_L"] });
      return { ...s, before: see(s.before), after: see(s.after) };
    });
    window.shot = (id, phase, view) => {
      const start = performance.now();
      const s = display(B.SCENARIO_BY_ID[id]);
      for (const b of v.loadedBones) v.setBoneVisible(b, s.groups.includes(v.atlas.bone(b).group) && !s.hidden?.includes(b));
      v.applyScene(s.before);
      v.setSection(s.section ?? null);
      v.setView(view ?? s.view);
      v.frameScenes(B.scenarioStages(s), s.focus ?? v.loadedBones.filter((b) => v.isBoneVisible(b) && !b.startsWith("femur")), s.focus ? 1.25 : 1.05);
      v.applyScene(s[phase]);
      v.tick();
      v.tick();
      const ms = Math.round(performance.now() - start);
      if (ms > SLOW) console.error(`${id} (${phase}) took ${ms} ms to draw`);
    };
  }, [lang, SLOW]);
  return page;
}
