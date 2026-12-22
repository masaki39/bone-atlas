"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORY_NAME, formatMeasure, measureLabel, measureName, REGION_NAME, SCENARIO_BY_ID, SCENARIOS, scenarioText, type Scenario } from "bone-atlas";
import type { AtlasViewer } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";
import { Comments } from "@/components/Comments";
import { useLocale } from "@/lib/i18n";

const ALL_GROUPS = ["pelvis", "femur", "lumbar", "thoracic", "cervical"];
type Phase = "before" | "playing" | "after";

export default function CasesPage() {
  return (
    <Suspense>
      <Cases />
    </Suspense>
  );
}

function Cases() {
  const params = useSearchParams();
  const embed = params.get("embed") === "1";
  const [viewer, setViewer] = useState<AtlasViewer | null>(null);
  const [id, setId] = useState(params.get("id") ?? "degenerative-spondylolisthesis");
  const [phase, setPhase] = useState<Phase>("before");
  const [loop, setLoop] = useState(params.get("loop") === "1");
  const [snap, setSnap] = useState<{ before?: number[]; after?: number[] }>({});
  const token = useRef(0);
  const { locale, t } = useLocale();
  const base: Scenario = SCENARIO_BY_ID[id] ?? SCENARIOS[0];
  // 側面から見るとき、腸骨が腰椎に重なるので半透明にする
  const s = useMemo<Scenario>(() => {
    const lateral = (base.view === "right" || base.view === "left") && base.groups.includes("pelvis");
    if (!lateral) return base;
    const dress = (spec: Scenario["before"]) => ({ ...spec, ghost: [...(spec.ghost ?? []), "hip_R", "hip_L"] });
    return { ...base, before: dress(base.before), after: dress(base.after) };
  }, [base]);
  const tx = scenarioText(s, locale);

  const onReady = useCallback((v: AtlasViewer) => {
    setViewer(v);
    return () => setViewer(null);
  }, []);

  const read = useCallback((v: AtlasViewer, sc: Scenario) => sc.measures.map((m) => {
    try {
      return m.compute(v.lookup);
    } catch {
      return Number.NaN;
    }
  }), []);

  const show = useCallback(
    (which: "before" | "after", sc: Scenario, v: AtlasViewer) => {
      token.current++;
      v.applyScene(which === "before" ? sc.before : sc.after);
      setPhase(which);
      setSnap((p) => ({ ...p, [which]: read(v, sc) }));
    },
    [read],
  );

  const play = useCallback(
    async (sc: Scenario, v: AtlasViewer) => {
      const t = ++token.current;
      setPhase("playing");
      v.applyScene(sc.before);
      setSnap({ before: read(v, sc) });
      await new Promise((r) => setTimeout(r, 600));
      if (t !== token.current) return;
      await v.animateScene(sc.before, sc.after, 2200);
      if (t !== token.current) return;
      setPhase("after");
      setSnap((p) => ({ ...p, after: read(v, sc) }));
    },
    [read],
  );

  // シナリオが変わったら骨の表示・カメラを合わせて最初から再生
  useEffect(() => {
    if (!viewer) return;
    for (const g of ALL_GROUPS) viewer.setGroupVisible(g, s.groups.includes(g));
    for (const b of s.hidden ?? []) viewer.setBoneVisible(b, false);
    viewer.applyScene(s.before);
    viewer.setSection(s.section ? viewer.landmarkWorld(s.section.landmark)[1] + (s.section.offset ?? 0) : null, { fill: s.section?.fill });
    viewer.setView(s.view);
    viewer.frame(focusOf(viewer, s), s.focus ? 1.25 : 1.05);
    setSnap({});
    play(s, viewer);
    const url = new URL(window.location.href);
    url.searchParams.set("id", s.id);
    window.history.replaceState(null, "", url);
  }, [viewer, s, play]);

  // ループ再生 (スライド埋め込み用)
  useEffect(() => {
    if (!viewer || !loop || phase !== "after") return;
    const t = setTimeout(() => play(s, viewer), 2500);
    return () => clearTimeout(t);
  }, [viewer, loop, phase, s, play]);

  const live = useLiveValue(useMemo(() => (viewer ? () => read(viewer, s) : null), [viewer, s, read]), 100);

  const grouped = useMemo(() => {
    const out: Record<string, Scenario[]> = {};
    for (const sc of SCENARIOS) (out[sc.category] ??= []).push(sc);
    return out;
  }, []);

  return (
    <div className={embed ? "cases embed" : "cases"}>
      {!embed && (
        <nav className="case-list">
          {Object.entries(grouped).map(([cat, list]) => (
            <section key={cat}>
              <h3>{CATEGORY_NAME[locale][cat as Scenario["category"]]}</h3>
              <ul>
                {list.map((sc) => (
                  <li key={sc.id} className={sc.id === s.id ? "selected" : ""} onClick={() => setId(sc.id)}>
                    {scenarioText(sc, locale).name}
                    <span className="tag">{REGION_NAME[locale][sc.region]}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      )}
      <div className="case-stage">
        <AtlasCanvas groups={ALL_GROUPS} onReady={onReady} />
        <div className="phase-badge">
          {phase === "before" ? tx.beforeLabel : phase === "after" ? tx.afterLabel : `${tx.beforeLabel} → ${tx.afterLabel}`}
        </div>
      </div>
      <aside className="case-info">
        <div className="muted">
          {CATEGORY_NAME[locale][s.category]} · {REGION_NAME[locale][s.region]}
        </div>
        <h1>{tx.name}</h1>
        <div className="muted small">{locale === "ja" ? s.text.en.name : s.text.ja.name}</div>
        <p>{tx.summary}</p>
        <div className="row">
          <button className={phase === "before" ? "active" : ""} onClick={() => viewer && show("before", s, viewer)}>
            {tx.beforeLabel}
          </button>
          <button onClick={() => viewer && play(s, viewer)}>▶ {t("Play", "再生")}</button>
          <button className={phase === "after" ? "active" : ""} onClick={() => viewer && show("after", s, viewer)}>
            {tx.afterLabel}
          </button>
          <label className="small">
            <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> {t("Loop", "ループ")}
          </label>
        </div>
        {s.measures.length > 0 && (
          <table className="measures">
            <thead>
              <tr>
                <td />
                <td className="v muted">{tx.beforeLabel}</td>
                <td className="v muted">{tx.afterLabel}</td>
                <td className="v muted">{t("Now", "現在")}</td>
              </tr>
            </thead>
            <tbody>
              {s.measures.map((m, i) => (
                <tr key={m.id}>
                  <td title={measureName(m, locale)}>
                    {measureLabel(m, locale)}
                    {m.normal && <span className="muted small"> ({m.normal})</span>}
                  </td>
                  <td className="v">{fmt(m, snap.before?.[i])}</td>
                  <td className="v">{fmt(m, snap.after?.[i])}</td>
                  <td className="v">{fmt(m, live?.[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <h3>{t("Key points", "要点")}</h3>
        <ul className="points">
          {tx.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {tx.assumptions && (
          <>
            <h3>{t("Estimated values (no source)", "推定値 (出典なし)")}</h3>
            <ul className="points muted small">
              {tx.assumptions.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        )}
        <div className="row">
          {(["right", "left", "anterior", "posterior", "superior"] as const).map((v) => (
            <button key={v} onClick={() => viewer?.setView(v)}>
              {locale === "ja" ? { right: "右", left: "左", anterior: "前", posterior: "後", superior: "上" }[v] : { right: "Right", left: "Left", anterior: "Front", posterior: "Back", superior: "Top" }[v]}
            </button>
          ))}
          <button onClick={() => viewer && viewer.frame(focusOf(viewer, s), s.focus ? 1.25 : 1.05)}>{t("Fit", "合わせる")}</button>
        </div>
        {!embed && <Comments page="/cases" target={s.id} />}
        <p className="muted small">
          {t(
            "Schematic for teaching: one BodyParts3D skeleton deformed by rules. Not for diagnosis or surgical planning.",
            "教育用の模式図。形は BodyParts3D の 1 体を変形したもので、診断・手術計画には使えない。",
          )}
        </p>
      </aside>
    </div>
  );
}

/** カメラを合わせる骨: 指定がなければ大腿骨以外の表示中の骨 */
function focusOf(v: AtlasViewer, s: Scenario): string[] {
  return s.focus ?? v.loadedBones.filter((b) => v.isBoneVisible(b) && !b.startsWith("femur"));
}

function fmt(m: Scenario["measures"][number], v: number | undefined) {
  return v === undefined || !Number.isFinite(v) ? "–" : formatMeasure(m, v);
}
