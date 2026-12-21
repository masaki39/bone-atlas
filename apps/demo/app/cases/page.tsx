"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORY_NAME, formatMeasure, REGION_NAME, SCENARIO_BY_ID, SCENARIOS, type Scenario } from "bone-atlas";
import type { AtlasViewer } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";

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
  const base: Scenario = SCENARIO_BY_ID[id] ?? SCENARIOS[0];
  // 側面から見るとき、腸骨が腰椎に重なるので半透明にする
  const s = useMemo<Scenario>(() => {
    const lateral = (base.view === "right" || base.view === "left") && base.groups.includes("pelvis");
    if (!lateral) return base;
    const dress = (spec: Scenario["before"]) => ({ ...spec, ghost: [...(spec.ghost ?? []), "hip_R", "hip_L"] });
    return { ...base, before: dress(base.before), after: dress(base.after) };
  }, [base]);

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
    viewer.setSection(s.section ? viewer.landmarkWorld(s.section.landmark)[1] + (s.section.offset ?? 0) : null);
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
              <h3>{CATEGORY_NAME[cat as Scenario["category"]]}</h3>
              <ul>
                {list.map((sc) => (
                  <li key={sc.id} className={sc.id === s.id ? "selected" : ""} onClick={() => setId(sc.id)}>
                    {sc.name_ja}
                    <span className="tag">{REGION_NAME[sc.region]}</span>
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
          {phase === "before" ? s.beforeLabel : phase === "after" ? s.afterLabel : `${s.beforeLabel} → ${s.afterLabel}`}
        </div>
      </div>
      <aside className="case-info">
        <div className="muted">
          {CATEGORY_NAME[s.category]} · {REGION_NAME[s.region]}
        </div>
        <h1>{s.name_ja}</h1>
        <div className="muted small">{s.name_en}</div>
        <p>{s.summary}</p>
        <div className="row">
          <button className={phase === "before" ? "active" : ""} onClick={() => viewer && show("before", s, viewer)}>
            {s.beforeLabel}
          </button>
          <button onClick={() => viewer && play(s, viewer)}>▶ 再生</button>
          <button className={phase === "after" ? "active" : ""} onClick={() => viewer && show("after", s, viewer)}>
            {s.afterLabel}
          </button>
          <label className="small">
            <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> ループ
          </label>
        </div>
        {s.measures.length > 0 && (
          <table className="measures">
            <thead>
              <tr>
                <td />
                <td className="v muted">{s.beforeLabel}</td>
                <td className="v muted">{s.afterLabel}</td>
                <td className="v muted">現在</td>
              </tr>
            </thead>
            <tbody>
              {s.measures.map((m, i) => (
                <tr key={m.id}>
                  <td title={m.name_en}>
                    {m.abbr}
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
        <h3>要点</h3>
        <ul className="points">
          {s.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="row">
          {(["right", "left", "anterior", "posterior", "superior"] as const).map((v) => (
            <button key={v} onClick={() => viewer?.setView(v)}>
              {{ right: "右", left: "左", anterior: "前", posterior: "後", superior: "上" }[v]}
            </button>
          ))}
          <button onClick={() => viewer && viewer.frame(focusOf(viewer, s), s.focus ? 1.25 : 1.05)}>合わせる</button>
        </div>
        <p className="muted small">教育用の模式図。形は BodyParts3D の 1 体を変形したもので、診断・手術計画には使えない。</p>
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
