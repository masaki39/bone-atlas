"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { lumbarLordosis, pelvicIncidence, pelvicTilt, sacralSlope, tiltPelvis } from "bone-atlas";
import { addPelvicParameterOverlays, COLORS, type AtlasViewer } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";
import { useLocale } from "@/lib/i18n";

const hex = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

export default function PelvicTiltSlide() {
  const [viewer, setViewer] = useState<AtlasViewer | null>(null);
  const [tilt, setTilt] = useState(0);
  const anim = useRef<number | null>(null);
  const { locale, t } = useLocale();

  const onReady = useCallback((v: AtlasViewer) => {
    setViewer(v);
    for (const id of ["hip_R", "hip_L"]) v.setBoneStyle(id, { opacity: 0.35 });
    v.showLandmarks(["S1_sup_ant", "S1_sup_post", "femoral_head_center_R", "femoral_head_center_L"], { label: false, size: 2.5 });
    const remove = addPelvicParameterOverlays(v);
    v.setView("right");
    v.frame(["hip_R", "hip_L", "sacrum", "L1", "L5"], 1.0);
    return () => {
      remove();
      setViewer(null);
    };
  }, []);

  useEffect(() => viewer?.setPose(tiltPelvis(tilt)), [viewer, tilt]);

  // ?tilt=20 のように URL で初期角度を指定できる (スライドへの埋め込み用)
  useEffect(() => {
    const t = Number(new URLSearchParams(window.location.search).get("tilt"));
    if (viewer && Number.isFinite(t) && t !== 0) setTilt(t);
  }, [viewer]);

  /** 現在の角度から target までなめらかに動かす */
  const animateTo = (target: number) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    const start = tilt;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1200);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setTilt(start + (target - start) * e);
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  };

  const read = useMemo(
    () => (viewer ? () => ({ PI: pelvicIncidence(viewer.lookup), PT: pelvicTilt(viewer.lookup), SS: sacralSlope(viewer.lookup), LL: lumbarLordosis(viewer.lookup) }) : null),
    [viewer],
  );
  const v = useLiveValue(read, 50);

  return (
    <div className="slide">
      <AtlasCanvas groups={["pelvis", "femur", "lumbar"]} onReady={onReady} />
      <aside>
        <h1>{t("Tilting the pelvis does not change PI", "骨盤が傾いても PI は変わらない")}</h1>
        {locale === "ja" ? (
          <p>
            骨盤を股関節軸（左右の大腿骨頭中心を結ぶ線）まわりに傾けると、
            <b style={{ color: hex(COLORS.PT) }}>PT（骨盤傾斜角）</b>と
            <b style={{ color: hex(COLORS.SS) }}>SS（仙骨傾斜角）</b>は変化するが、
            その和である <b style={{ color: hex(COLORS.PI) }}>PI（骨盤形態角）</b>は一定に保たれる。
          </p>
        ) : (
          <p>
            When the pelvis tilts about the hip axis (the line through both femoral head centres),{" "}
            <b style={{ color: hex(COLORS.PT) }}>PT (pelvic tilt)</b> and{" "}
            <b style={{ color: hex(COLORS.SS) }}>SS (sacral slope)</b> change, but their sum,{" "}
            <b style={{ color: hex(COLORS.PI) }}>PI (pelvic incidence)</b>, stays the same.
          </p>
        )}
        <div className="big-values">
          <div style={{ color: hex(COLORS.PI) }}>PI<b>{v ? v.PI.toFixed(1) : "–"}°</b></div>
          <div style={{ color: hex(COLORS.PT) }}>PT<b>{v ? v.PT.toFixed(1) : "–"}°</b></div>
          <div style={{ color: hex(COLORS.SS) }}>SS<b>{v ? v.SS.toFixed(1) : "–"}°</b></div>
        </div>
        <div className="formula">PI = PT + SS</div>
        <p className="muted">LL {v ? v.LL.toFixed(1) : "–"}°</p>

        <h3 className="muted">{t("Pelvic tilt", "骨盤の傾き")}</h3>
        <input type="range" min={-25} max={25} step={0.5} value={tilt} onChange={(e) => setTilt(Number(e.target.value))} />
        <div className="row" style={{ justifyContent: "space-between" }}>
          <button onClick={() => animateTo(-20)}>{t("Retrovert", "後傾")}</button>
          <button onClick={() => animateTo(0)}>{t("Neutral", "中間")}</button>
          <button onClick={() => animateTo(20)}>{t("Antevert", "前傾")}</button>
        </div>
        <p className="muted" style={{ marginTop: 16 }}>
          {t(
            "Retroversion makes PT larger and SS smaller (compensation for sagittal imbalance); anteversion does the opposite. The lumbar spine follows: it loses lordosis (LL) with retroversion and gains it with anteversion (drawn 1:1, an estimate). PI is a property of the pelvis's shape and does not change with posture.",
            "後傾すると PT が大きく SS が小さくなる（矢状面バランスの代償）。前傾ではその逆になる。腰椎も連動し、後傾では前弯 (LL) が減って後弯方向へ、前傾では前弯が増える (1:1 の配分は推定)。PI は骨盤固有の形態で、姿勢では変わらない。",
          )}
        </p>
        <div className="row">
          <button onClick={() => viewer?.setView("right")}>{t("Lateral", "右側面")}</button>
          <button onClick={() => viewer?.setView("anterior")}>{t("Front", "正面")}</button>
        </div>
      </aside>
    </div>
  );
}
