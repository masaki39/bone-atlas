"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatMeasure, MEASURES, measureLabel, measureName, tiltPelvis, type Atlas } from "bone-atlas";
import type { AtlasViewer, ViewName } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";
import { useLocale } from "@/lib/i18n";

const VIEWS: [ViewName, string, string][] = [
  ["anterior", "Front", "前"],
  ["posterior", "Back", "後"],
  ["right", "Right", "右"],
  ["left", "Left", "左"],
  ["superior", "Top", "上"],
];

export default function ViewerPage() {
  const [viewer, setViewer] = useState<AtlasViewer | null>(null);
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set(["thoracic", "cervical"]));
  const { locale, t } = useLocale();
  const [label, setLabel] = useState<"ja" | "en" | "id" | "none">(locale);
  useEffect(() => setLabel(locale), [locale]);
  const [showLm, setShowLm] = useState(true);
  const [tilt, setTilt] = useState(0);

  const onReady = useCallback((v: AtlasViewer, a: Atlas) => {
    setViewer(v);
    setAtlas(a);
    for (const g of ["thoracic", "cervical"]) v.setGroupVisible(g, false);
    v.setView("anterior");
    v.frame();
    return () => setViewer(null);
  }, []);

  // 表示中の骨のランドマークを出す
  const visibleLandmarks = useMemo(() => {
    if (!atlas) return [];
    return [...atlas.landmarks.values()].filter((l) => !hidden.has(atlas.bone(l.bone).group)).map((l) => l.id);
  }, [atlas, hidden]);

  useEffect(() => {
    if (!viewer) return;
    viewer.hideLandmarks();
    if (!showLm || !atlas) return;
    // 椎骨のランドマークは数が多いのでラベルなし
    const isVertebra = (id: string) => ["cervical", "thoracic", "lumbar"].includes(atlas.bone(atlas.landmark(id).bone).group);
    viewer.showLandmarks(visibleLandmarks.filter((id) => !isVertebra(id)), { label: label === "none" ? false : label });
    viewer.showLandmarks(visibleLandmarks.filter(isVertebra), { label: false, size: 1.6, color: 0xffa39e });
  }, [viewer, atlas, visibleLandmarks, showLm, label]);

  const toggleGroup = (g: string) => {
    const next = new Set(hidden);
    if (next.has(g)) next.delete(g);
    else next.add(g);
    setHidden(next);
    viewer?.setGroupVisible(g, !next.has(g));
  };

  const read = useMemo(
    () => (viewer ? () => MEASURES.map((m) => ({ ...m, value: m.compute(viewer.lookup) })) : null),
    [viewer],
  );
  const values = useLiveValue(read);

  return (
    <div className="layout">
      <AtlasCanvas onReady={onReady} />
      <aside className="panel">
        <h3>{t("Bones", "表示する骨")}</h3>
        {atlas?.manifest.groups.map((g) => (
          <label key={g.id}>
            <input type="checkbox" checked={!hidden.has(g.id)} onChange={() => toggleGroup(g.id)} />
            {locale === "ja" ? g.name_ja : g.name_en}
          </label>
        ))}

        <h3>{t("View", "視点")}</h3>
        <div className="row">
          {VIEWS.map(([v, en, ja]) => (
            <button key={v} onClick={() => viewer?.setView(v)}>{t(en, ja)}</button>
          ))}
          <button onClick={() => viewer?.frame()}>{t("Fit", "全体")}</button>
        </div>

        <h3>{t("Landmarks", "ランドマーク")}</h3>
        <label>
          <input type="checkbox" checked={showLm} onChange={(e) => setShowLm(e.target.checked)} />
          {t("Show", "表示")} ({visibleLandmarks.length})
        </label>
        <div className="row" style={{ marginTop: 6 }}>
          {(["ja", "en", "id", "none"] as const).map((l) => (
            <button key={l} className={label === l ? "active" : ""} onClick={() => setLabel(l)}>
              {{ ja: "日本語", en: "English", id: "ID", none: t("None", "なし") }[l]}
            </button>
          ))}
        </div>

        <h3>{t("Pelvic tilt (about the hip axis)", "骨盤の傾き (股関節軸まわり)")}</h3>
        <input
          type="range" min={-30} max={30} step={0.5} value={tilt}
          onChange={(e) => {
            const v = Number(e.target.value);
            setTilt(v);
            viewer?.setPose(tiltPelvis(v));
          }}
        />
        <div className="muted">{tilt > 0 ? t("Anteverted", "前傾") : tilt < 0 ? t("Retroverted", "後傾") : t("Neutral", "中間")} {Math.abs(tilt)}°</div>

        <h3>{t("Measurements", "計測値")}</h3>
        <table className="measures">
          <tbody>
            {values?.map((m) => (
              <tr key={m.id}>
                <td>{measureLabel(m, locale)} <span className="muted">{measureName(m, locale)}</span></td>
                <td className="v">{formatMeasure(m, m.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </aside>
    </div>
  );
}
