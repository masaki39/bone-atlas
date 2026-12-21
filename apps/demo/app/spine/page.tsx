"use client";

import { useCallback, useMemo, useState } from "react";
import { add, cervicalLordosis, lumbarLordosis, normalize, scale, sub, thoracicKyphosis, type Atlas, type PointLookup, type Vec3 } from "bone-atlas";
import type { AtlasViewer } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";
import { useLocale } from "@/lib/i18n";

/** 終板 (前端・後端) を延長した線 */
const endplateLine = (prefix: string, ext = 25) => (g: PointLookup): Vec3[] => {
  const a = g(`${prefix}_post`);
  const b = g(`${prefix}_ant`);
  const d = normalize(sub(b, a));
  return [sub(a, scale(d, ext)), add(b, scale(d, ext))];
};

const COBB = [
  { id: "CL", en: "Cervical lordosis (C2–C7)", name: "頸椎前弯 (C2–C7)", color: 0x9254de, lines: ["C2_inf", "C7_inf"], fn: cervicalLordosis },
  { id: "TK", en: "Thoracic kyphosis (T4–T12)", name: "胸椎後弯 (T4–T12)", color: 0x73d13d, lines: ["T4_sup", "T12_inf"], fn: thoracicKyphosis },
  { id: "LL", en: "Lumbar lordosis (L1–S1)", name: "腰椎前弯 (L1–S1)", color: 0xf759ab, lines: ["L1_sup", "S1_sup"], fn: lumbarLordosis },
];

export default function SpinePage() {
  const [viewer, setViewer] = useState<AtlasViewer | null>(null);
  const [showAll, setShowAll] = useState(true);
  const { t } = useLocale();

  const onReady = useCallback((v: AtlasViewer, atlas: Atlas) => {
    setViewer(v);
    for (const id of ["hip_R", "hip_L"]) v.setBoneStyle(id, { opacity: 0.3 });
    // すべての終板を細線で
    const endplates = [...atlas.landmarks.keys()].filter((id) => /_(sup|inf)_ant$/.test(id)).map((id) => id.slice(0, -4));
    for (const p of endplates) v.addOverlay(`ep-${p}`, endplateLine(p, 4), { color: 0x597ef7 });
    for (const c of COBB) {
      for (const l of c.lines) v.addOverlay(`${c.id}-${l}`, endplateLine(l, 45), { color: c.color });
      v.addLabel(c.id, (g) => add(g(`${c.lines[0]}_ant`), [0, (g(`${c.lines[1]}_ant`)[1] - g(`${c.lines[0]}_ant`)[1]) / 2, 70]), (g) => `${c.id} ${c.fn(g).toFixed(1)}°`);
    }
    v.setView("right", { target: [0, 330, 0], distance: 2600 });
    v.frame(undefined, 0.95);
    return () => setViewer(null);
  }, []);

  const toggleAll = (on: boolean) => {
    setShowAll(on);
    if (!viewer?.atlas) return;
    // 終板の細線はオーバーレイ ID の接頭辞 "ep-" で管理
    for (const id of [...viewer.atlas.landmarks.keys()].filter((id) => /_(sup|inf)_ant$/.test(id)).map((id) => id.slice(0, -4))) {
      if (on) viewer.addOverlay(`ep-${id}`, endplateLine(id, 4), { color: 0x597ef7 });
      else viewer.removeOverlay(`ep-${id}`);
    }
  };

  const read = useMemo(() => (viewer ? () => COBB.map((c) => ({ ...c, value: c.fn(viewer.lookup) })) : null), [viewer]);
  const values = useLiveValue(read, 200);

  return (
    <div className="slide">
      <AtlasCanvas groups={["pelvis", "lumbar", "thoracic", "cervical"]} onReady={onReady} />
      <aside>
        <h1>{t("Sagittal alignment of the spine", "脊柱の矢状面アライメント")}</h1>
        <p>
          {t(
            "Seen from the side, the cervical and lumbar spine are lordotic and the thoracic spine is kyphotic. Each curve is measured as the angle between the endplates of its end vertebrae (Cobb angle).",
            "側面から見た脊柱は、頸椎と腰椎で前弯、胸椎で後弯を示す。弯曲の大きさは、上下端の椎体の終板がなす角（Cobb 角）で表す。",
          )}
        </p>
        <table className="measures">
          <tbody>
            {values?.map((c) => (
              <tr key={c.id}>
                <td><b style={{ color: `#${c.color.toString(16)}` }}>{c.id}</b> <span className="muted">{t(c.en, c.name)}</span></td>
                <td className="v">{c.value.toFixed(1)}°</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted" style={{ marginTop: 16 }}>
          {t("Values come from a single BodyParts3D skeleton and are not reference values.", "値は BodyParts3D の 1 体のモデルから求めたもので、標準値ではない。")}
        </p>
        <label>
          <input type="checkbox" checked={showAll} onChange={(e) => toggleAll(e.target.checked)} />
          {t("Show every endplate", "すべての終板を表示")}
        </label>
        <div className="row" style={{ marginTop: 8 }}>
          <button onClick={() => viewer?.setView("right")}>{t("Lateral", "右側面")}</button>
          <button onClick={() => viewer?.setView("anterior")}>{t("Front", "正面")}</button>
          <button onClick={() => viewer?.frame()}>{t("Fit", "全体")}</button>
        </div>
      </aside>
    </div>
  );
}
