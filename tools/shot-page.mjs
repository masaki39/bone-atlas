// シナリオを 1 枚ずつ描く画面 (tools/shots.mjs と tools/shots-diff.mjs が使う)。Playwright は依存に入れていないので、NODE_PATH か手元のものを使う。
import { createRequire } from "node:module";
import { join } from "node:path";

export const { chromium } = createRequire(import.meta.url)("playwright");

/** dist: apps/standalone/dist の場所。戻り値の画面では window.shot(id, "before" | "after", view?) が使える。 */
export async function openPage(browser, dist, { lang = "en", size: [W, H] = [560, 460], errors = [] } = {}) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const f of ["data.js", "bone-atlas.standalone.js"]) await page.addScriptTag({ path: join(dist, f) });
  await page.evaluate(async (lang) => {
    document.body.innerHTML = '<div id="v" style="position:fixed;inset:0"></div>';
    const B = window.BoneAtlas, D = window.BONE_ATLAS_DATA;
    const v = new B.AtlasViewer(document.getElementById("v"), { background: 0x16131b, locale: lang });
    await v.load(B.createAtlas(D.manifest, D.models, D.overrides));
    window.shot = (id, phase, view) => {
      const s = B.SCENARIO_BY_ID[id];
      const lateral = (s.view === "left" || s.view === "right") && s.groups.includes("pelvis");
      for (const b of v.loadedBones) v.setBoneVisible(b, s.groups.includes(v.atlas.bone(b).group) && !s.hidden?.includes(b));
      v.applyScene(s.before);
      v.setSection(s.section ?? null);
      v.setView(view ?? s.view);
      v.frameScenes(B.scenarioStages(s), s.focus ?? v.loadedBones.filter((b) => v.isBoneVisible(b) && !b.startsWith("femur")), s.focus ? 1.25 : 1.05);
      const spec = s[phase];
      v.applyScene(lateral ? { ...spec, ghost: [...(spec.ghost ?? []), "hip_R", "hip_L"] } : spec);
      v.tick();
      v.tick();
    };
  }, lang);
  return page;
}
