// シナリオを 1 枚ずつ描く画面 (tools/shots.mjs と tools/shots-diff.mjs が使う)。Playwright は依存に入れていないので、NODE_PATH か手元のものを使う。
import { createRequire } from "node:module";
import { join } from "node:path";

export const { chromium } = createRequire(import.meta.url)("playwright");

/** 1 枚を組み立てる時間の上限 (ms)。ふだんは 0.5 秒以内で、混み合う CI で最初の 1 枚を描くときでも十数秒までの見込み。超えるなら、開いた人の画面が固まる */
const SLOW = 25_000;

/** dist: apps/standalone/dist の場所。戻り値の画面では window.shot(id, 段階, view?) が使える。段階は "before"・"after" か、何番目の状態か (0 が前)。 */
export async function openPage(browser, dist, { lang = "en", size: [W, H] = [560, 460], errors = [], /** 1 枚がこの時間を超えたら失敗とみなす */ slow = SLOW } = {}) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const f of ["data.js", "bone-atlas.standalone.js"]) await page.addScriptTag({ path: join(dist, f) });
  await page.evaluate(async ([lang, SLOW]) => {
    document.body.innerHTML = '<div id="v" style="position:fixed;inset:0"></div>';
    const B = window.BoneAtlas, D = window.BONE_ATLAS_DATA;
    const v = new B.AtlasViewer(document.getElementById("v"), { background: 0x16131b, locale: lang });
    await v.load(B.createAtlas(D.manifest, D.models, D.overrides));
    // tools/media.mjs が、同じ画面から画像を取り出すのに使う
    window.viewer = v;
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
      v.setClearSight?.(B.clearsSight(s));
      v.setView(view ?? s.view);
      v.frameScenes(B.scenarioStages(s), s.focus ?? v.loadedBones.filter((b) => v.isBoneVisible(b) && !b.startsWith("femur")), B.frameMargin?.(s) ?? (s.focus ? 1.25 : 1.05) /* 変更前の版と比べるとき、frameMargin のない版でも描けるように */);
      v.applyScene(typeof phase === "number" ? B.scenarioStages(s)[phase] : s[phase]);
      v.tick();
      v.tick();
      const ms = Math.round(performance.now() - start);
      if (ms > SLOW) console.error(`${id} (${phase}) took ${ms} ms to draw`);
    };
    // tools/anim-jumps.mjs 用: 動きを刻んで描き、となりのコマと大きく違う画素の割合 (%) を返す
    const small = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const grab = () => {
      v.tick();
      const c = v.renderer.domElement;
      [small.canvas.width, small.canvas.height] = [c.width, c.height];
      small.drawImage(c, 0, 0);
      return small.getImageData(0, 0, c.width, c.height).data;
    };
    // 溶け込みの 1 刻みでも、明るい骨が透けるときは 80 ほど変わる。端の刻みは動きがほとんどないので、小さな差も拾う
    const differ = (a, b, limit) => {
      let n = 0;
      for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > limit) n++;
      return (400 * n) / a.length;
    };
    /** move 番目の動きの、時刻 t の画面 (shot のあとに) */
    // 同じ症例を続けて動かす間は、状態のオブジェクトを使い回す (作り直すと、骨や部品も毎回組み直される)
    let made = {};
    window.stages = (id) => (made.id === id ? made : (made = { id, list: B.scenarioStages(display(B.SCENARIO_BY_ID[id])) })).list;
    window.between = (id, move, t) => {
      const st = window.stages(id);
      v.seekScene(st[move], st[move + 1], t);
      v.tick();
    };
    window.jumps = (id) => {
      const s = display(B.SCENARIO_BY_ID[id]);
      window.shot(id, "before");
      const st = B.scenarioStages(s);
      return st.slice(1).map((to, i) => {
        const from = st[i];
        const at = [0, 0.002, ...Array.from({ length: 24 }, (_, i) => 0.03 + (0.94 * i) / 23), 0.998, 1];
        let last = null;
        const d = at.map((t, i) => {
          v.seekScene(from, to, t);
          const now = grab();
          const x = last ? differ(last, now, i === 1 || i === at.length - 1 ? 60 : 120) : 0;
          last = now;
          return x;
        }).slice(1);
        const max = Math.max(...d);
        // 端 (0.002 の刻み) は動きがほとんどないので、差はそのまま飛び。途中は、ふつうの動き (大きいほうから 1/4) の 2 倍を引く
        const typical = [...d.slice(1, -1)].sort((a, b) => a - b)[18];
        const scores = d.map((x, k) => (k === 0 || k === d.length - 1 ? x : x - 2 * typical));
        const jump = Math.max(...scores);
        const k = scores.indexOf(jump);
        return { move: i + 1, jump, at: k === 0 ? "start" : k === d.length - 1 ? "end" : `${at[k].toFixed(2)}-${at[k + 1].toFixed(2)}`, start: d[0], end: d.at(-1), max };
      });
    };
  }, [lang, slow]);
  return page;
}
