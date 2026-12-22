"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Atlas, LandmarkOverrides, Vec3 } from "bone-atlas";
import type { AtlasViewer, ViewName } from "bone-atlas/three";
import { AtlasCanvas } from "@/components/AtlasCanvas";
import { Comments } from "@/components/Comments";
import { callApi } from "@/lib/api";
import { useLocale } from "@/lib/i18n";
import { useComments } from "@/lib/useComments";

const VIEWS: [ViewName, string, string][] = [
  ["anterior", "Front", "前"],
  ["posterior", "Back", "後"],
  ["right", "Right", "右"],
  ["left", "Left", "左"],
  ["superior", "Top", "上"],
  ["inferior", "Bottom", "下"],
];

export default function EditorPage() {
  const comments = useComments();
  const [viewer, setViewer] = useState<AtlasViewer | null>(null);
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [group, setGroup] = useState("pelvis");
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, setPending] = useState<LandmarkOverrides>({});
  const [manual, setManual] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const down = useRef<{ x: number; y: number } | null>(null);
  const { locale, t } = useLocale();

  const onReady = useCallback((v: AtlasViewer, a: Atlas) => {
    setViewer(v);
    setAtlas(a);
    setManual(new Set([...a.landmarks.values()].filter((l) => l.method === "manual").map((l) => l.id)));
    return () => setViewer(null);
  }, []);

  const groupBones = useMemo(() => (atlas ? atlas.bonesInGroup(group).map((b) => b.id) : []), [atlas, group]);
  const landmarks = useMemo(
    () => (atlas ? [...atlas.landmarks.values()].filter((l) => groupBones.includes(l.bone)) : []),
    [atlas, groupBones],
  );

  // 表示する骨とランドマーク
  useEffect(() => {
    if (!viewer || !atlas) return;
    for (const id of viewer.bones.keys()) viewer.setBoneVisible(id, groupBones.includes(id));
    viewer.hideLandmarks();
    const others = landmarks.filter((l) => l.id !== selected).map((l) => l.id);
    viewer.showLandmarks(others, { label: "id", size: 1.8, color: 0xff7875 });
    if (selected) viewer.showLandmarks([selected], { label: locale, size: 3.2, color: 0xfadb14 });
  }, [viewer, atlas, groupBones, landmarks, selected, pending, locale]);

  useEffect(() => {
    if (!viewer) return;
    viewer.setView("anterior");
    viewer.frame(groupBones);
  }, [viewer, groupBones]);

  const onPointerDown = (e: React.PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) return; // ドラッグ (回転) は無視
    if (!viewer || !atlas || !selected) return;
    const hit = viewer.pick(e.clientX, e.clientY);
    if (!hit) return;
    const lm = atlas.landmark(selected);
    if (hit.bone !== lm.bone) {
      setMessage(t(`${selected} is on ${lm.bone} (you clicked ${hit.bone})`, `${selected} は ${lm.bone} 上のランドマークです (クリックしたのは ${hit.bone})`));
      return;
    }
    const pos = hit.local.map((c) => Math.round(c * 100) / 100) as Vec3;
    viewer.moveLandmark(selected, pos);
    setPending((p) => ({ ...p, [selected]: { bone: lm.bone, position: pos } }));
    setMessage(t(`Moved ${selected} (not saved)`, `${selected} を移動しました (未保存)`));
  };

  const post = (payload: object) => callApi("/api/landmarks", payload, t("Passphrase for saving", "保存用の合言葉"));
  const deployNote = process.env.NODE_ENV === "production" ? t(" The site updates after the redeploy (about a minute).", " 再デプロイ後 (約 1 分) にサイトへ反映されます。") : "";

  const save = async () => {
    const res = await post({ set: pending });
    if (!res.ok) {
      setMessage(t(`Save failed: ${res.status}`, `保存に失敗しました: ${res.status}`));
      return;
    }
    setManual((m) => new Set([...m, ...Object.keys(pending)]));
    setMessage(t(`Saved ${Object.keys(pending).length} to assets/landmarks.manual.json.`, `${Object.keys(pending).length} 件を assets/landmarks.manual.json に保存しました。`) + deployNote);
    setPending({});
  };

  const revert = async (id: string) => {
    const res = await post({ remove: [id] });
    if (!res.ok) {
      setMessage(t(`Revert failed: ${res.status}`, `元に戻せませんでした: ${res.status}`));
      return;
    }
    setMessage(t(`Reverted ${id} to the automatic position. Reload to see it.`, `${id} を自動推定値に戻しました。再読み込みで反映されます。`) + deployNote);
    setManual((m) => new Set([...m].filter((x) => x !== id)));
  };

  const pendingCount = Object.keys(pending).length;

  return (
    <div className="layout">
      <div className="canvas" onPointerDown={onPointerDown} onPointerUp={onPointerUp} style={{ display: "flex" }}>
        <AtlasCanvas onReady={onReady} />
      </div>
      <aside className="panel">
        <h3>{t("Bone group", "骨のグループ")}</h3>
        <div className="row">
          {atlas?.manifest.groups.map((g) => (
            <button key={g.id} className={group === g.id ? "active" : ""} onClick={() => { setGroup(g.id); setSelected(null); }}>
              {locale === "ja" ? g.name_ja : g.name_en}
            </button>
          ))}
        </div>
        <h3>{t("View", "視点")}</h3>
        <div className="row">
          {VIEWS.map(([v, en, ja]) => (
            <button key={v} onClick={() => viewer?.setView(v)}>{t(en, ja)}</button>
          ))}
        </div>

        <h3>{t("How to", "使い方")}</h3>
        <p className="muted" style={{ margin: 0 }}>
          {t("Pick a landmark in the list, then click the bone surface to move it. Drag to rotate, scroll to zoom.", "一覧でランドマークを選び、骨の表面をクリックすると移動します。ドラッグで回転、ホイールで拡大。")}
        </p>
        <div className="row" style={{ margin: "8px 0" }}>
          <button className={pendingCount ? "active" : ""} disabled={!pendingCount} onClick={save}>{t("Save", "保存")} ({pendingCount})</button>
          {selected && manual.has(selected) && <button onClick={() => revert(selected)}>{t("Revert to automatic", "自動推定に戻す")}</button>}
        </div>
        {message && <p className="muted">{message}</p>}

        {/* 位置を直すほどでない指摘や、骨・計測への指摘もここから Issue にできる */}
        <Comments page="/editor" target={selected ?? group} comments={comments} />

        <h3>{t("Landmarks", "ランドマーク")} ({landmarks.length})</h3>
        <ul className="lm-list">
          {landmarks.map((l) => (
            <li key={l.id} className={selected === l.id ? "selected" : ""} onClick={() => setSelected(l.id)}>
              <span>{locale === "ja" ? l.name_ja : l.name_en} <span className="tag">{l.id}</span></span>
              <span className="tag">{pending[l.id] ? t("unsaved", "未保存") : manual.has(l.id) ? t("manual", "手動") : t("auto", "自動")}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
