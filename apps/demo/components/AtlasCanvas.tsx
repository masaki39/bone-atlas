"use client";

import { useEffect, useRef, useState } from "react";
import { loadAtlas, type Atlas } from "bone-atlas";
import { AtlasViewer, type ViewerOptions } from "bone-atlas/three";
import { useLocale } from "@/lib/i18n";

export interface AtlasCanvasProps {
  /** 読み込む骨。省略時はすべて。 */
  groups?: string[];
  bones?: string[];
  options?: ViewerOptions;
  /** 読み込み完了時に呼ばれる。戻り値の関数はアンマウント時に呼ばれる。 */
  onReady: (viewer: AtlasViewer, atlas: Atlas) => void | (() => void);
  className?: string;
  /** 読み込み中に見せる画像 (遅い回線では 3D が出るまで 10 秒ほどかかる) */
  poster?: string;
}

export function AtlasCanvas({ groups, bones, options, onReady, className, poster }: AtlasCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const { locale, t } = useLocale();
  const viewerRef = useRef<AtlasViewer | null>(null);
  useEffect(() => viewerRef.current?.setLocale(locale), [locale]);

  useEffect(() => {
    const el = ref.current!;
    const viewer = new AtlasViewer(el, { locale, ...options });
    viewerRef.current = viewer;
    let cleanup: void | (() => void);
    let disposed = false;
    loadAtlas("/atlas")
      .then(async (atlas) => {
        await viewer.load(atlas, { groups, bones });
        if (disposed) return;
        cleanup = onReadyRef.current(viewer, atlas);
        setLoading(false);
      })
      .catch((e: unknown) => setError(String(e)));
    return () => {
      disposed = true;
      if (cleanup) cleanup();
      viewer.dispose();
      viewerRef.current = null;
    };
    // 骨の組み合わせが変わったときだけ作り直す
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(groups), JSON.stringify(bones)]);

  return (
    <div ref={ref} className={className ?? "canvas"}>
      {loading && !error && (
        <div className="canvas-status">
          {/* 飾りの下絵なので alt は空。大きさは決まっているので next/image は使わない */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {poster && <img src={poster} alt="" />}
          <span>{poster ? t("Loading the 3D view…", "3D を読み込み中…") : t("Loading…", "読み込み中…")}</span>
        </div>
      )}
      {error && <div className="canvas-status error">{error}</div>}
    </div>
  );
}

/** viewer から定期的に値を読み出して React の state にする。 */
export function useLiveValue<T>(read: (() => T) | null, intervalMs = 100): T | null {
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    if (!read) return;
    setValue(read());
    const t = setInterval(() => setValue(read()), intervalMs);
    return () => clearInterval(t);
  }, [read, intervalMs]);
  return value;
}
