"use client";

import { Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  add, ageAdjustedTargets, cervicalModifiers, derivedPoints, gapScore, idealAlignment, MEASURE_BY_ID, measureLabel, measureName, pelvicIncidence, schwabModifiers, VERTEBRAE,
  type Atlas, type OverlayKind, type PointLookup, type SceneSpec, type SchwabModifier, type Vec3,
} from "bone-atlas";
import { posedLookup, type AtlasViewer } from "bone-atlas/three";
import { AtlasCanvas } from "@/components/AtlasCanvas";
import { useLocale } from "@/lib/i18n";
import css from "./lab.module.css";
import { fromQuery, LEVELS, NEUTRAL, posture, presetLab, PRESETS, RANGE, samePosture, sceneOf, SHAPES, toQuery, type Lab } from "./lab";

type Tone = "ok" | "mild" | "bad";
type Text = [en: string, ja: string];

const SCHWAB: Record<SchwabModifier, { tone: Tone; text: Text }> = {
  "0": { tone: "ok", text: ["0 (normal)", "0 (正常)"] },
  "+": { tone: "mild", text: ["+ (moderate)", "+ (中等度)"] },
  "++": { tone: "bad", text: ["++ (marked)", "++ (高度)"] },
};

const GAP_CATEGORY: Record<string, { tone: Tone; text: Text }> = {
  proportioned: { tone: "ok", text: ["Proportioned (0–2)", "均整 (0–2)"] },
  "moderately-disproportioned": { tone: "mild", text: ["Moderately disproportioned (3–6)", "中等度の不均整 (3–6)"] },
  "severely-disproportioned": { tone: "bad", text: ["Severely disproportioned (7–13)", "高度の不均整 (7–13)"] },
};

const GRADE: Record<string, Text> = {
  aligned: ["aligned", "適正"],
  "severe-retroversion": ["severe retroversion", "高度の後傾"],
  "moderate-retroversion": ["moderate retroversion", "中等度の後傾"],
  anteversion: ["anteversion", "前傾"],
  "severe-hypolordosis": ["severe hypolordosis", "高度の前弯不足"],
  "moderate-hypolordosis": ["moderate hypolordosis", "中等度の前弯不足"],
  hyperlordosis: ["hyperlordosis", "前弯過剰"],
  "severe-hypolordotic": ["severe hypolordotic maldistribution", "下位の前弯が高度に不足"],
  "moderate-hypolordotic": ["moderate hypolordotic maldistribution", "下位の前弯が中等度に不足"],
  hyperlordotic: ["hyperlordotic maldistribution", "下位の前弯が過剰"],
  "severe-positive": ["severe positive malalignment", "高度の前方偏位"],
  "moderate-positive": ["moderate positive malalignment", "中等度の前方偏位"],
  negative: ["negative malalignment", "後方偏位"],
};

const SHAPE_TEXT: Record<string, Text> = {
  caudal: ["mostly L4–S1", "主に L4–S1"],
  uniform: ["evenly", "均等"],
  cranial: ["mostly L1–L3", "主に L1–L3"],
};

const OVERLAYS: { id: string; kinds: OverlayKind[]; text: Text }[] = [
  { id: "sva", kinds: ["sva"], text: ["SVA", "SVA"] },
  { id: "pelvic", kinds: ["pelvic"], text: ["PI / PT / SS", "PI / PT / SS"] },
  { id: "curves", kinds: ["lordosis", "kyphosis", "cervical"], text: ["LL / TK / CL", "LL / TK / CL"] },
  { id: "axis", kinds: [], text: ["T1 / T4 / L1 to hip", "T1 / T4 / L1–股関節"] },
  { id: "rest", kinds: [], text: ["Starting posture (dashed)", "初期姿勢 (破線)"] },
];
const AXIS = [["T1", 0xff9c6e], ["T4", 0x5cdbd3], ["L1", 0xb37feb]] as const;

const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
const deg = (v: number, d = 1) => `${v.toFixed(d).replace("-", "−")}°`;

export default function SpinePage() {
  return (
    <Suspense>
      <AlignmentLab />
    </Suspense>
  );
}

function AlignmentLab() {
  const params = useSearchParams();
  const [lab, setLab] = useState<Lab>(() => fromQuery(params));
  const [ready, setReady] = useState<{ viewer: AtlasViewer; atlas: Atlas } | null>(null);
  const [shown, setShown] = useState<string[]>(["sva", "rest"]);
  const [copied, setCopied] = useState<"no" | "yes" | "manual">("no");
  const { locale, t } = useLocale();
  const tx = (s: Text) => t(s[0], s[1]);

  const onReady = useCallback((viewer: AtlasViewer, atlas: Atlas) => {
    setReady({ viewer, atlas });
    viewer.setView("left");
    viewer.frame(viewer.loadedBones.filter((b) => !b.startsWith("femur")), 1);
    return () => setReady(null);
  }, []);

  // 値は画面を通さずに計算する (アニメーションの途中でも、行き着く先の値を出す)
  const state = useMemo(() => {
    if (!ready) return null;
    const p = posture(ready.atlas, lab);
    return { posture: p, get: posedLookup(ready.atlas, p.pose, p.cuts) };
  }, [ready, lab]);

  const nextScene = useMemo(() => state && sceneOf(state.posture, OVERLAYS.filter((o) => shown.includes(o.id)).flatMap((o) => o.kinds)), [state, shown]);

  // 骨切りの作り直しは重いので、数値の表示を先に済ませてから当てる
  const scene = useDeferredValue(nextScene);

  // スライダーは姿勢だけを当て、骨切り・作図が変わるときは作り直す。プリセットなどはなめらかに動かす
  const last = useRef<{ viewer: AtlasViewer; scene: SceneSpec } | null>(null);
  const smooth = useRef(false);
  const running = useRef(0);
  const token = useRef(0);
  useEffect(() => {
    if (!ready || !scene) return;
    const { viewer } = ready;
    const from = last.current?.viewer === viewer ? last.current.scene : null;
    last.current = { viewer, scene };
    const mine = ++token.current;
    if (from && smooth.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      running.current = mine;
      viewer.animateScene(from, scene, 900).then(() => {
        if (running.current === mine) running.current = 0;
      });
    } else if (from && !running.current && JSON.stringify([from.cuts, from.overlays]) === JSON.stringify([scene.cuts, scene.overlays])) {
      viewer.setPose(scene.pose ?? {});
    } else {
      running.current = 0;
      viewer.applyScene(scene);
    }
    smooth.current = false;
  }, [ready, scene]);

  // 骨盤角の線と、初期姿勢の線
  useEffect(() => {
    if (!ready || !shown.includes("axis")) return;
    const { viewer } = ready;
    const hip = derivedPoints.hipAxisCenter;
    viewer.addOverlay("axis-S1", (g) => [hip(g), derivedPoints.s1Mid(g)], { color: 0x8c8c8c });
    for (const [v, color] of AXIS) {
      viewer.addOverlay(`axis-${v}`, (g) => [hip(g), g(`${v}_body_center`)], { color });
      viewer.addLabel(`axis-${v}`, (g) => add(g(`${v}_body_center`), [0, 0, -95]), (g) => `${v === "T1" ? "TPA" : `${v}PA`} ${deg(MEASURE_BY_ID[v === "T1" ? "TPA" : `${v}PA`].compute(g))}`);
    }
    return () => {
      viewer.removeOverlay("axis-S1");
      for (const [v] of AXIS) {
        viewer.removeOverlay(`axis-${v}`);
        viewer.removeLabel(`axis-${v}`);
      }
    };
  }, [ready, shown]);
  useEffect(() => {
    if (!ready || !shown.includes("rest")) return;
    const { viewer, atlas } = ready;
    const g = atlas.point as PointLookup;
    const line: Vec3[] = [derivedPoints.hipAxisCenter(g), derivedPoints.s1Mid(g), ...VERTEBRAE.filter((v) => v !== "C1").reverse().map((v) => g(`${v}_body_center`))];
    viewer.addOverlay("rest", () => line, { color: 0xbfbfbf, dashed: true, width: 1.5 });
    return () => viewer.removeOverlay("rest");
  }, [ready, shown]);

  // URL に状態を残す。スライダーを動かしている間は書かない (Safari は短時間の replaceState の回数に上限がある)
  const href = useCallback(() => {
    const q = toQuery(lab);
    const lang = `lang=${locale}`;
    return `${window.location.pathname}?${q ? `${q}&` : ""}${lang}`;
  }, [lab, locale]);
  useEffect(() => {
    const id = setTimeout(() => window.history.replaceState(null, "", href()), 300);
    return () => clearTimeout(id);
  }, [href]);
  useEffect(() => setCopied("no"), [lab]);

  const set = (patch: Partial<Lab>, animate = false) => {
    smooth.current = animate;
    setLab((s) => ({ ...s, ...patch }));
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href(), window.location.href).href);
      setCopied("yes");
    } catch {
      setCopied("manual");
    }
  };

  const get = state?.get;
  const val = (id: string) => (get ? MEASURE_BY_ID[id].compute(get) : Number.NaN);
  const show = (id: string) => {
    const v = val(id);
    if (!Number.isFinite(v)) return "–";
    const u = MEASURE_BY_ID[id].unit;
    return u === "°" ? deg(v) : `${v.toFixed(0).replace("-", "−")}${u === "mm" ? " mm" : "%"}`;
  };
  const schwab = get && schwabModifiers(get);
  const gap = get ? gapScore(get, lab.age) : null;
  const neck = get && cervicalModifiers(get);
  const ideal = get && idealAlignment(pelvicIncidence(get));
  const target = ageAdjustedTargets(lab.age);
  const chip = (tone: Tone, text: string) => <span className={`${css.chip} ${css[tone]}`}>{text}</span>;
  const grade3 = (g: 0 | 1 | 2) => chip((["ok", "mild", "bad"] as const)[g], t(`grade ${g}`, `グレード ${g}`));

  const slider = (key: "ll" | "tk" | "cl" | "pt", label: Text, measure: string, value = lab[key], disabled = false) => (
    <div className={css.slider}>
      <label htmlFor={`lab-${key}`}>{tx(label)}</label>
      <output htmlFor={`lab-${key}`}>
        {signed(Math.round(value))}° <small>→ {measureLabel(MEASURE_BY_ID[measure], locale)} {show(measure)}</small>
      </output>
      <input id={`lab-${key}`} type="range" min={RANGE[key][0]} max={RANGE[key][1]} step={1} value={value} disabled={disabled} onChange={(e) => set({ [key]: Number(e.target.value) })} />
    </div>
  );

  const retro = state?.posture.retroversion ?? 0;
  const status = !state
    ? ""
    : state.posture.exhausted
      ? t(
          `Decompensated: the pelvis has reached the ${RANGE.pt[1]}° limit of retroversion set here, and SVA is still ${show("SVA")}.`,
          `非代償: 骨盤の後傾がこのページの上限 ${RANGE.pt[1]}° に達しても、SVA は ${show("SVA")} 残る。`,
        )
      : lab.comp && retro > 0.5
        ? t(
            `Compensated: ${retro.toFixed(0)}° of retroversion brings SVA back to ${show("SVA")}. The cost appears in PT (${show("PT")}); retroversion changes neither PI−LL nor TPA.`,
            `代償あり: 骨盤が ${retro.toFixed(0)}° 後傾して SVA は ${show("SVA")} に戻る。そのぶん PT が ${show("PT")} に増える。後傾しても PI−LL と TPA は変わらない。`,
          )
        : val("SVA") >= 40
          ? t("The trunk leans forward. Switch on compensation to see what the pelvis can do about it.", "体幹が前に傾いている。「骨盤の後傾で代償する」を入れると、骨盤でどこまで戻せるかが分かる。")
          : t("Move a slider, or choose a preset.", "スライダーを動かすか、典型像を選ぶ。");

  const rows: { id: string; ref?: string; chip?: React.ReactNode }[] = [
    { id: "SS", ref: ideal && deg(ideal.ss) },
    { id: "LL", ref: ideal && deg(ideal.ll) },
    { id: "L4-S1" },
    { id: "TK" },
    { id: "TPA", ref: "< 14°" },
    { id: "GT", ref: ideal && deg(ideal.gt) },
    { id: "L1PA", ref: ideal && deg(ideal.l1pa) },
    { id: "T4PA", ref: t("L1PA ± 4°", "L1PA ± 4°") },
    { id: "SSA", ref: "≈ 130–135°" },
    { id: "CL" },
    { id: "T1S" },
    { id: "T1S-CL", ref: "< 15°", chip: neck && grade3(neck.t1sCl) },
    { id: "cSVA", ref: "< 40 mm", chip: neck && grade3(neck.csva) },
  ];

  return (
    <div className={css.lab}>
      <div className={css.stage}>
        <AtlasCanvas onReady={onReady} />
        <div className={css.views}>
          <button onClick={() => ready?.viewer.setView("left")}>{t("Side", "側面")}</button>
          <button onClick={() => ready?.viewer.setView("anterior")}>{t("Front", "正面")}</button>
          <button onClick={() => ready?.viewer.frame(ready.viewer.loadedBones.filter((b) => !b.startsWith("femur")), 1)}>{t("Fit", "全体")}</button>
        </div>
        {/* スマホでは表がスライダーと同時に見えないので、主な値をモデルの脇にも出す */}
        {schwab && (
          <div className={css.live}>
            <span>PI−LL {show("PI-LL")} {chip(SCHWAB[schwab.piLl].tone, schwab.piLl)}</span>
            <span>PT {show("PT")} {chip(SCHWAB[schwab.pt].tone, schwab.pt)}</span>
            <span>SVA {show("SVA")} {chip(SCHWAB[schwab.sva].tone, schwab.sva)}</span>
            <span>GAP {gap ? `${gap.total}/13` : "–"} {gap && chip(GAP_CATEGORY[gap.category].tone, "")}</span>
          </div>
        )}
        <div className={css.legend}>
          {OVERLAYS.map((o) => (
            <label key={o.id}>
              <input type="checkbox" checked={shown.includes(o.id)} onChange={(e) => setShown((s) => (e.target.checked ? [...s, o.id] : s.filter((x) => x !== o.id)))} />
              {tx(o.text)}
            </label>
          ))}
        </div>
      </div>

      <aside className={css.panel}>
        <h1>{t("Sagittal alignment lab", "矢状面アライメントの実験")}</h1>
        <p>
          {t("Change the curves and watch the balance of the whole spine. ", "弯曲を変えて、脊柱全体のバランスがどう変わるかを見る。")}
          <b>{t(`PI is fixed at ${show("PI")}`, `PI は ${show("PI")} で固定`)}</b>
          {t(": it is the shape of this one pelvis, so no slider changes it.", "。この骨盤 1 つの形で決まるため、どのスライダーでも変わらない。")}
        </p>

        <div className={css.presets}>
          {PRESETS.map((p) => {
            const target = presetLab(p.set, lab.age);
            return (
              <button key={p.id} className={samePosture(lab, target) ? "active" : ""} aria-pressed={samePosture(lab, target)} onClick={() => set(target, true)}>
                {t(p.en, p.ja)}
              </button>
            );
          })}
        </div>
        <p className={css.status} aria-live="polite">{status}</p>

        {slider("ll", ["Lumbar lordosis", "腰椎前弯"], "LL")}
        <div className={css.selects}>
          <label htmlFor="lab-shape">{t("Spread the change", "変化の配分")}</label>
          <select id="lab-shape" value={lab.shape} onChange={(e) => set({ shape: e.target.value as Lab["shape"] }, true)}>
            {SHAPES.map((s) => <option key={s} value={s}>{tx(SHAPE_TEXT[s])}</option>)}
          </select>
        </div>
        {slider("tk", ["Thoracic kyphosis", "胸椎後弯"], "TK")}
        {slider("cl", ["Cervical lordosis", "頸椎前弯"], "CL")}
        {slider("pt", ["Pelvic retroversion", "骨盤の後傾"], "PT", retro, lab.comp)}
        <label className={css.check}>
          <input type="checkbox" checked={lab.comp} onChange={(e) => set(e.target.checked ? { comp: true } : { comp: false, pt: 0 }, true)} />
          {t("Compensate: retrovert the pelvis to bring SVA back", "骨盤の後傾で代償する (SVA を戻す)")}
        </label>

        <h2>{t("Correction at one level", "1 高位の矯正")}</h2>
        <div className={css.selects}>
          <select
            aria-label={t("Type of correction", "矯正の種類")}
            value={lab.kind}
            onChange={(e) => {
              const kind = e.target.value as Lab["kind"];
              set({ kind, corr: kind === "pso" ? 30 : kind === "disc" ? 10 : 0 }, true);
            }}
          >
            <option value="none">{t("None", "なし")}</option>
            <option value="disc">{t("Disc angle", "椎間板の角度")}</option>
            <option value="pso">{t("PSO (wedge osteotomy)", "PSO (楔状骨切り)")}</option>
          </select>
          {lab.kind !== "none" && (
            <select aria-label={t("Level", "高位")} value={lab.level} onChange={(e) => set({ level: e.target.value }, true)}>
              {LEVELS.map((l, i) => <option key={l} value={l}>{lab.kind === "pso" ? l : `${l}/${LEVELS[i + 1] ?? "S1"}`}</option>)}
            </select>
          )}
        </div>
        {lab.kind !== "none" && (
          <div className={css.slider}>
            <label htmlFor="lab-corr">{t("Lordosis added there", "その高位で足す前弯")}</label>
            <output htmlFor="lab-corr">{signed(lab.corr)}°</output>
            <input id="lab-corr" type="range" min={RANGE[lab.kind][0]} max={RANGE[lab.kind][1]} step={1} value={lab.corr} onChange={(e) => set({ corr: Number(e.target.value) })} />
          </div>
        )}
        <div className={css.presets}>
          <button onClick={() => set(NEUTRAL, true)}>{t("Reset", "リセット")}</button>
          <button onClick={share}>{copied === "yes" ? t("Link copied", "リンクをコピーした") : t("Copy link", "リンクをコピー")}</button>
        </div>
        {copied === "manual" && <p className={css.note}>{t("Copying is blocked here. The address bar already holds this posture.", "ここではコピーできない。アドレスバーの URL にこの姿勢が入っている。")}</p>}

        <h2>{t("SRS-Schwab sagittal modifiers", "SRS-Schwab 矢状面モディファイア")}</h2>
        <div className={css.tiles}>
          {([["PI-LL", "piLl"], ["PT", "pt"], ["SVA", "sva"]] as const).map(([id, k]) => (
            <div key={id} className={css.tile}>
              {measureLabel(MEASURE_BY_ID[id], locale)}
              <b>{show(id)}</b>
              {schwab && chip(SCHWAB[schwab[k]].tone, tx(SCHWAB[schwab[k]].text))}
            </div>
          ))}
        </div>

        <h2>{t("GAP score", "GAP スコア")}</h2>
        {gap ? (
          <>
            <div className={css.gap}>
              <span><b>{gap.total}</b> / 13</span>
              {chip(GAP_CATEGORY[gap.category].tone, tx(GAP_CATEGORY[gap.category].text))}
            </div>
            <table className={css.table}>
              <thead>
                <tr><th>{t("Component", "項目")}</th><th className={css.num}>{t("Value", "値")}</th><th>{t("Grade", "区分")}</th><th className={css.num}>{t("Points", "点")}</th></tr>
              </thead>
              <tbody>
                {([
                  ["rpv", ["Pelvic version (SS − ideal)", "骨盤 (SS − 理想値)"]],
                  ["rll", ["Lordosis (LL − ideal)", "前弯 (LL − 理想値)"]],
                  ["ldi", ["Distribution (LDI)", "前弯の配分 (LDI)"]],
                  ["rsa", ["Global tilt (GT − ideal)", "全体 (GT − 理想値)"]],
                ] as [("rpv" | "rll" | "ldi" | "rsa"), Text][]).map(([k, label]) => (
                  <tr key={k}>
                    <td>{tx(label)}</td>
                    <td className={css.num}>{k === "ldi" ? show("LDI") : deg(gap[k].value)}</td>
                    <td>{chip(gap[k].points === 0 ? "ok" : gap[k].points === 1 ? "mild" : gap[k].points === 2 && k !== "ldi" ? "mild" : "bad", tx(GRADE[gap[k].grade]))}</td>
                    <td className={css.num}>{gap[k].points}</td>
                  </tr>
                ))}
                <tr><td>{t("Age", "年齢")}</td><td className={css.num}>{lab.age}</td><td>{lab.age >= 60 ? t("60 or over", "60 歳以上") : t("under 60", "60 歳未満")}</td><td className={css.num}>{gap.agePoints}</td></tr>
              </tbody>
            </table>
          </>
        ) : (
          <p className="muted">{state ? t("Not defined: there is no lumbar lordosis.", "腰椎に前弯がないため計算できない。") : "–"}</p>
        )}

        <h2>{t("Age", "年齢")}</h2>
        <div className={css.slider}>
          <label htmlFor="lab-age">{t("Age used for GAP and the targets below", "GAP と下の目標値に使う年齢")}</label>
          <output htmlFor="lab-age">{lab.age}</output>
          <input id="lab-age" type="range" min={RANGE.age[0]} max={RANGE.age[1]} step={1} value={lab.age} onChange={(e) => set({ age: Number(e.target.value) })} />
        </div>
        <table className={css.table}>
          <thead><tr><th>{t("Age-adjusted target", "年齢で調整した目標")}</th><th className={css.num}>{t("Target", "目標")}</th><th className={css.num}>{t("Now", "現在")}</th></tr></thead>
          <tbody>
            <tr><td>PI−LL</td><td className={css.num}>{deg(target.piLl)}</td><td className={css.num}>{show("PI-LL")}</td></tr>
            <tr><td>TPA</td><td className={css.num}>{deg(target.tpa)}</td><td className={css.num}>{show("TPA")}</td></tr>
            <tr><td>SVA</td><td className={css.num}>{`${target.sva} mm`.replace("-", "−")}</td><td className={css.num}>{show("SVA")}</td></tr>
          </tbody>
        </table>

        <h2>{t("Other measurements", "そのほかの計測")}</h2>
        <table className={css.table}>
          <thead><tr><th>{t("Measure", "計測")}</th><th className={css.num}>{t("Now", "現在")}</th><th className={css.num}>{t("Reference", "目安")}</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{measureLabel(MEASURE_BY_ID[r.id], locale)}</b><small>{measureName(MEASURE_BY_ID[r.id], locale)}</small></td>
                <td className={css.num}>{show(r.id)}</td>
                <td className={css.num}>{r.ref ?? "–"}{r.chip && <div>{r.chip}</div>}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>{t("How to read this", "読み方")}</h2>
        <ul className={css.note} style={{ paddingLeft: 18 }}>
          <li>{t(
            "The cut-offs come from standing radiographs. This is a single skeleton reconstructed lying down, so its categories show how the systems work and do not grade a person.",
            "区分の境目は立位 X 線で決められたもの。このモデルは臥位の 1 体なので、区分は分類の仕組みを見るためのもので、人の評価ではない。",
          )}</li>
          <li>{t(
            "The starting posture itself carries little of its lordosis at L4–S1 (LDI 36%), so it already scores 2 GAP points.",
            "初期姿勢のままでも L4–S1 の前弯が少なく (LDI 36%)、GAP スコアはすでに 2 点ある。",
          )}</li>
          <li>{t(
            `Estimated, not from a source: the preset angles, the slider ranges, how a change is spread over the levels, and the ${RANGE.pt[1]}° limit of retroversion.`,
            `出典のない推定値: 典型像の角度、スライダーの範囲、変化の高位ごとの配分、骨盤後傾の上限 ${RANGE.pt[1]}°。`,
          )}</li>
          <li>{t(
            "Everything above a changed level moves as one block. A real person would also flatten the thoracic spine and bend the knees, so real SVA changes are smaller.",
            "変えた高位より上はひとかたまりで動く。実際の人では胸椎を反らせたり膝を曲げたりもするので、SVA の変化はこれより小さい。",
          )}</li>
          <li>{t(
            "The GAP score was made to predict mechanical complications after adult deformity surgery, not to screen healthy spines.",
            "GAP スコアは成人脊柱変形の手術後の機械的合併症を予測するためのもので、健常者の評価には使わない。",
          )}</li>
          <li>{t("For education only — not for diagnosis or surgical planning.", "教育用。診断や手術計画には使えない。")}</li>
        </ul>
        <details className={css.note}>
          <summary>{t("Sources", "出典")}</summary>
          <ul>
            <li>SRS-Schwab: Schwab F, et al. Spine 2012</li>
            <li>GAP, {t("ideal", "理想値")} SS / LL / GT: Yilgor C, et al. J Bone Joint Surg Am 2017</li>
            <li>TPA: Protopsaltis T, et al. J Bone Joint Surg Am 2014</li>
            <li>GT: Obeid I, et al. Eur Spine J 2016</li>
            <li>L1PA, T4PA: Hills J, et al. Spine 2022</li>
            <li>T1S−CL, cSVA: Ames CP, et al. J Neurosurg Spine 2015</li>
            <li>SSA: {t("means of 135 ± 8° and 130.4 ± 8.1° are both quoted in reviews", "総説には平均 135 ± 8° と 130.4 ± 8.1° の両方がある")}</li>
            <li>{t(
              "Age-adjusted targets: idea from Lafage R, et al. Spine 2016; formulas as printed in later papers. The PT formula is left out because sources disagree on it.",
              "年齢で調整した目標: 考え方は Lafage R, et al. Spine 2016、式は後の論文に載っているもの。PT の式は文献で食い違うため載せていない。",
            )}</li>
            <li>{t("Formulas and cut-offs were checked in abstracts and secondary sources, not in every original paper.", "式と境目は抄録と二次文献で確かめた。すべての原著本文は確認していない。")}</li>
          </ul>
        </details>
      </aside>
    </div>
  );
}
