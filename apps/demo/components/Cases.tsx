"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { caseLegend, CATEGORY_NAME, TOPIC_NAME, classificationLinks, clearsSight, displayScenario, formatMeasure, frameMargin, measureLabel, measureName, REGION_NAME, relatedScenarios, SCENARIO_BY_ID, scenarioStages, scenarioText, stageAt, type Scenario } from "bone-atlas";
import type { AtlasViewer, ViewName } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";
import { CaseList } from "@/components/CaseList";
import { CodeBlock } from "@/components/CodeBlock";
import { Comments } from "@/components/Comments";
import { Icon } from "@/components/Icon";
import { References } from "@/components/References";
import { recordVideo, saveImage, saveModel, saveSheet, videoType, type ImageWidth } from "@/lib/capture";
import { useComments } from "@/lib/useComments";
import { ALL_CASE_IDS } from "@/lib/caseSearch";
import { DEFAULT_ID, embedCode, embedPath, ogImage } from "@/lib/cases";
import { caseSheet } from "@/lib/media";
import { creditText, SITE, SITE_NAME } from "@/lib/site";
import { casePath, formatPhase, readCaseUrl, readLocation, writeCaseUrl, DATA_PAGE, dataPath } from "@/lib/caseUrl";
import { useLocale } from "@/lib/i18n";
import { slidesFile } from "@/lib/media";

const ALL_GROUPS = ["pelvis", "femur", "leg", "foot", "shoulder", "forearm", "hand", "lumbar", "thoracic", "cervical"];
const PLAY_MS = 3000;
/** 手順のある術式: 1 段階の動きと、次の段階へ進む前に止めて見せる時間 */
const STEP_MS = 2400;
const STEP_PAUSE_MS = 600;
/** 1 コマに進める時間の上限。描くのに時間のかかったコマの分は待たせる (動きが飛んで見えないように) */
const MAX_FRAME_MS = 50;
/** 再生の前に「前」の状態を見せておく時間 */
const HOLD_MS = 600;
/** 動画の最後に「後」の状態を見せておく時間 */
const END_MS = 1200;
const CREDIT = "bone-atlas.masaki39.net (CC BY 4.0) · 3D models: BodyParts3D, © The Database Center for Life Science (CC BY 4.0)";
/** この幅以下は縦に並べる (globals.css の @media と同じ値) */
const NARROW = "(max-width: 760px)";

type Mode = "before" | "between" | "playing" | "after";

const VIEW_BUTTONS: { view: ViewName; en: string; ja: string }[] = [
  { view: "right", en: "Right", ja: "右" },
  { view: "left", en: "Left", ja: "左" },
  { view: "anterior", en: "Front", ja: "前" },
  { view: "posterior", en: "Back", ja: "後" },
  { view: "superior", en: "Top", ja: "上" },
];

const SHORTCUTS: { keys: string[]; en: string; ja: string }[] = [
  { keys: ["Space"], en: "Play / pause", ja: "再生・一時停止" },
  { keys: ["←", "→"], en: "Before / after, or previous / next step", ja: "前の状態・後の状態 (手順があれば前・次の段階)" },
  { keys: ["↑", "↓"], en: "Previous / next case (also [ and ])", ja: "前の症例・次の症例 ([ と ] でも)" },
  { keys: ["/"], en: "Search the list", ja: "一覧を検索" },
  { keys: ["?"], en: "This help", ja: "このヘルプ" },
];

export function Cases() {
  // 症例は URL が正。戻る・進むでも追従する
  const params = useSearchParams();
  const pathname = usePathname();
  const url = useMemo(() => readCaseUrl(pathname, params), [pathname, params]);
  const { locale, t } = useLocale();
  const comments = useComments();
  const [canvas, setCanvas] = useState<AtlasViewer | null>(null);
  /** 骨を読み終えた症例。症例に出る部位の骨だけを読むので、切り替えたときに足りなければ読み足す */
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [mode, setMode] = useState<Mode>("before");
  /** 途中で見せている段階 (何番目の動きの途中・終わりか) */
  const [step, setStep] = useState(0);
  const [snap, setSnap] = useState<{ before?: number[]; after?: number[] }>({});

  /** 画像・動画の保存の様子 */
  const [saving, setSaving] = useState<"image" | "sheet" | "video" | null>(null);
  const [saveError, setSaveError] = useState<"failed" | "unsupported" | "hidden" | null>(null);

  const stage = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const percent = useRef<HTMLOutputElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const order = useRef<string[]>(ALL_CASE_IDS);
  /** いまの位置 0–1。毎フレーム変わるので state にしない */
  const pos = useRef(0);
  /** 再生の通し番号。増やすと前の再生は止まる */
  const run = useRef(0);
  const urlTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** 利用者がカメラを動かしたか。動かしていなければ大きさが変わったときに合わせ直す */
  const cameraMoved = useRef(false);

  const known = url.id ? SCENARIO_BY_ID[url.id] : undefined;
  const base: Scenario = known ?? SCENARIO_BY_ID[DEFAULT_ID];
  const s = useMemo(() => displayScenario(base), [base]);
  const stages = useMemo(() => scenarioStages(s), [s]);
  /** 動きの数 (手順がなければ 1) */
  const moves = stages.length - 1;
  const tx = scenarioText(s, locale);
  const legend = caseLegend(s);
  const [firstGroups] = useState(s.groups);
  /** この症例を見せる準備ができたビューア。読み足している間は null (操作は効かない) */
  const viewer = loadedFor === s.id ? canvas : null;

  useLayoutEffect(() => {
    if (!canvas?.atlas) return;
    let current = true;
    setLoadFailed(false);
    const atlas = canvas.atlas;
    const have = new Set(canvas.loadedBones);
    if (atlas.manifest.bones.every((b) => have.has(b.id) || !s.groups.includes(b.group))) return setLoadedFor(s.id);
    canvas.load(atlas, { groups: s.groups }).then(
      () => current && setLoadedFor(s.id),
      (e: unknown) => {
        console.error(e);
        if (current) setLoadFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [canvas, s]);

  const onReady = useCallback((v: AtlasViewer) => {
    setCanvas(v);
    return () => setCanvas(null);
  }, []);

  const read = useCallback((v: AtlasViewer, sc: Scenario) => sc.measures.map((m) => {
    try {
      return m.compute(v.lookup);
    } catch {
      return Number.NaN;
    }
  }), []);

  // ---------------------------------------------------------------- 位置と再生

  /** 前 (0) と後 (1) の間の位置を見せる。 */
  const seek = useCallback(
    (p: number) => {
      if (!viewer) return;
      pos.current = p;
      const { index, t: within } = stageAt(stages.length, p);
      viewer.seekScene(stages[index], stages[index + 1], within);
      setStep(index);
      const text = `${Math.round(p * 100)}%`;
      if (slider.current) {
        slider.current.value = String(p * 100);
        slider.current.setAttribute("aria-valuetext", text);
      }
      if (percent.current) percent.current.value = text;
    },
    [viewer, stages],
  );

  /** 再生を止めてその位置を見せる。 */
  const stopAt = useCallback(
    (p: number) => {
      run.current++;
      seek(p);
      setMode(p <= 0 ? "before" : p >= 1 ? "after" : "between");
    },
    [seek],
  );

  const play = useCallback(
    (from = 0, onEnd?: (finished: boolean) => void) => {
      const id = ++run.current;
      seek(from);
      setMode("playing");
      const ms = moves > 1 ? STEP_MS : PLAY_MS;
      // 段階の終わりで止めていたら、次の段階から始める
      let move = Math.min(moves - 1, Math.floor(from * moves + 0.005));
      let k = Math.max(0, from * moves - move);
      let hold = from > 0 ? 0 : HOLD_MS;
      let last: number | null = null;
      const frame = (now: number) => {
        if (id !== run.current) return onEnd?.(false);
        const dt = Math.min(MAX_FRAME_MS, Math.max(0, now - (last ?? now)));
        last = now;
        if (hold > 0) hold -= dt;
        else {
          // 緩急は seekScene が付ける
          k = Math.min(1, k + dt / ms);
          if (dt) seek((move + k) / moves);
        }
        if (k >= 1) {
          if (++move >= moves) {
            setMode("after");
            return onEnd?.(true);
          }
          [k, hold] = [0, STEP_PAUSE_MS];
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
    [seek, moves],
  );

  /** 利用者が選んだ位置を URL に残す。null は「開いたら再生」。 */
  const rememberPhase = useCallback((p: number | null, delay = 0) => {
    clearTimeout(urlTimer.current);
    const write = () => writeCaseUrl({ phase: p === null ? null : formatPhase(p) });
    // ドラッグ中に何度も書き換えない (Safari は回数を制限している)
    if (delay) urlTimer.current = setTimeout(write, delay);
    else write();
  }, []);

  const show = useCallback(
    (p: number) => {
      stopAt(p);
      rememberPhase(p);
    },
    [stopAt, rememberPhase],
  );

  /** 前・次の段階へ (手順がなければ前・後)。 */
  const showNext = useCallback(
    (dir: 1 | -1) => {
      const x = pos.current * moves;
      const near = Math.round(x);
      const at = Math.abs(x - near) < 0.01 ? near + dir : dir > 0 ? Math.ceil(x) : Math.floor(x);
      show(Math.min(moves, Math.max(0, at)) / moves);
    },
    [show, moves],
  );

  const togglePlay = useCallback(() => {
    if (!viewer) return;
    if (mode === "playing") return show(pos.current);
    rememberPhase(null);
    play(mode === "between" ? pos.current : 0);
  }, [viewer, mode, show, play, rememberPhase]);

  // ドラッグの入力は 1 フレームに 1 回にまとめる
  const dragFrame = useRef(0);
  const onSlide = (value: number) => {
    const id = ++run.current;
    cancelAnimationFrame(dragFrame.current);
    dragFrame.current = requestAnimationFrame(() => {
      if (id === run.current) stopAt(value);
    });
    rememberPhase(value, 300);
  };

  const fit = useCallback(() => {
    if (!viewer) return;
    frameScenario(viewer, s);
    cameraMoved.current = false;
  }, [viewer, s]);

  // シナリオが変わったら骨の表示・カメラを合わせ、URL の位置を見せるか最初から再生する
  useEffect(() => {
    if (!viewer) return;
    const u = readLocation();
    for (const g of ALL_GROUPS) viewer.setGroupVisible(g, s.groups.includes(g));
    for (const b of s.hidden ?? []) viewer.setBoneVisible(b, false);
    // 表の前・後の値は先に両方測っておく (途中や後から開いたリンクでもそろうように)
    viewer.applyScene(s.after);
    const after = read(viewer, s);
    viewer.applyScene(s.before);
    setSnap({ before: read(viewer, s), after });
    viewer.setSection(s.section ?? null);
    viewer.setClearSight(clearsSight(s));
    viewer.setView(u.view ?? s.view);
    fit();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (u.phase !== null) stopAt(u.phase);
    else if (still) stopAt(0);
    else play();
    // 古い形の URL (/cases?id=…) と、症例のない URL も /cases/<id> にそろえる
    if (!u.id || known) writeCaseUrl({ id: s.id });
    return () => {
      run.current++;
    };
  }, [viewer, s, known, read, fit, stopAt, play]);

  // 一覧から切り替えたときも、タブの題名を症例に合わせる
  useEffect(() => {
    document.title = `${tx.name} | ${SITE_NAME}`;
  }, [tx.name]);

  const live = useLiveValue(useMemo(() => (viewer ? () => read(viewer, s) : null), [viewer, s, read]), 100);

  // ---------------------------------------------------------------- 症例の切り替え

  const goTo = useCallback(
    (id: string) => {
      clearTimeout(urlTimer.current);
      if (readLocation().id === id) return play();
      // 位置と視点は症例ごとのもの。言語は引き継ぐ
      writeCaseUrl({ id, phase: null, view: null }, "push");
    },
    [play],
  );

  const goBy = useCallback(
    (step: 1 | -1) => {
      const ids = order.current;
      const now = readLocation().id ?? DEFAULT_ID;
      const i = ids.indexOf(now);
      // 絞り込みで一覧にないときは端から始める
      const next = i < 0 ? (step > 0 ? 0 : ids.length - 1) : (i + step + ids.length) % ids.length;
      goTo(ids[next]);
    },
    [goTo],
  );

  const hrefFor = useCallback(
    (id: string) => {
      const p = new URLSearchParams(params);
      for (const k of ["id", "phase", "view"]) p.delete(k);
      return casePath(id) + (p.size ? `?${p}` : "");
    },
    [params],
  );

  // ---------------------------------------------------------------- ステージの操作

  // 大きさが変わったら (画面の回転など) 合わせ直す。利用者が動かした視点はそのままにする
  useEffect(() => {
    if (!viewer || !stage.current) return;
    const onStart = () => {
      cameraMoved.current = true;
    };
    viewer.controls.addEventListener("start", onStart);
    let frame = 0;
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) return void (first = false);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!cameraMoved.current) fit();
      });
    });
    observer.observe(stage.current);
    return () => {
      viewer.controls.removeEventListener("start", onStart);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [viewer, fit]);

  // 縦に並べる幅では、ステージの上のホイールはページを送る (ピンチと Ctrl + ホイールは拡大のまま)
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && window.matchMedia(NARROW).matches) e.stopPropagation();
    };
    el.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => el.removeEventListener("wheel", onWheel, { capture: true });
  }, []);

  const setView = (view: ViewName) => {
    viewer?.setView(view);
    writeCaseUrl({ view });
  };

  const steps = moves > 1 ? tx.steps : undefined;
  const phaseText =
    mode === "before" ? tx.beforeLabel : mode === "after" ? tx.afterLabel : steps ? (s.classification ? steps[step] : `${step + 1}/${moves} ${steps[step]}`) : `${tx.beforeLabel} → ${tx.afterLabel}`;

  const openHelp = useCallback(() => {
    const d = help.current;
    if (d?.open) d.close();
    else d?.showModal();
  }, []);

  /** コメントに添える、いま見えているものの説明 (直すときに同じ画面を開けるように) */
  const context = () => {
    const phase = mode === "before" || mode === "after" ? phaseText : `${phaseText} (${Math.round(pos.current * 1000) / 10}%)`;
    return { phase: formatPhase(pos.current), view: url.view ?? s.view, label: phase };
  };

  // ---------------------------------------------------------------- 画像・動画の保存

  /** 骨の名前・計測値・作図の線を見せるか。保存する画像と動画もこれに従う */
  const [annotated, setAnnotated] = useState(true);
  useEffect(() => viewer?.setAnnotations(annotated), [viewer, annotated]);
  const captionRef = useRef({ title: "", phase: "", credit: CREDIT });
  captionRef.current = { title: annotated ? tx.name : "", phase: phaseText, credit: CREDIT };

  const [imageWidth, setImageWidth] = useState<ImageWidth>(null);
  const [transparent, setTransparent] = useState(false);
  /** 保存のメニュー。外を押すか Esc で閉じる */
  const [saveOpen, setSaveOpen] = useState(false);
  const saveBox = useRef<HTMLDivElement>(null);
  const saveButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!saveOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!saveBox.current?.contains(e.target as Node)) setSaveOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing || document.querySelector("dialog[open]")) return;
      setSaveOpen(false);
      saveButton.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [saveOpen]);
  /** コピーしたクレジット文。ok が false なら、手でコピーしてもらう */
  const [credit, setCredit] = useState<{ text: string; ok: boolean } | null>(null);
  useEffect(() => setCredit(null), [s.id, locale]);
  const onCopyCredit = async () => {
    const text = creditText(tx.name, `${window.location.origin}${casePath(s.id)}`);
    const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
    setCredit({ text, ok });
  };

  const onSaveImage = async () => {
    if (!viewer || saving) return;
    setSaving("image");
    setSaveError(null);
    try {
      const at = mode === "before" || mode === "after" ? mode : `${Math.round(pos.current * 100)}`;
      await saveImage(viewer, captionRef.current, `${s.id}-${at}${transparent ? "-transparent" : ""}`, { width: imageWidth, transparent });
    } catch (e) {
      console.error(e);
      setSaveError("failed");
    } finally {
      setSaving(null);
    }
  };

  /** 今見えている立体を glb で保存する。再生の途中なら、その形のまま */
  const onSaveModel = () => {
    if (!viewer || saving) return;
    setSaveError(null);
    stopAt(pos.current);
    try {
      const at = mode === "before" || mode === "after" ? mode : `${Math.round(pos.current * 100)}`;
      saveModel(viewer, tx.name, `${s.id}-${at}`);
    } catch (e) {
      console.error(e);
      setSaveError("failed");
    }
  };

  /** すべての段階を、今の視点のまま 1 枚に並べて保存する */
  const onSaveSheet = async () => {
    if (!viewer || saving) return;
    setSaving("sheet");
    setSaveError(null);
    const at = pos.current;
    stopAt(at);
    try {
      const labels = [tx.beforeLabel, ...(steps ?? [tx.afterLabel])];
      const panels = stages.map((spec, i) => ({ label: s.classification || !steps || !i ? labels[i] : `${i}. ${labels[i]}`, show: () => viewer.applyScene(spec) }));
      await saveSheet(viewer, { title: tx.name, credit: CREDIT }, panels, `${s.id}-all${transparent ? "-transparent" : ""}`, { width: imageWidth, transparent, fitted: !cameraMoved.current });
    } catch (e) {
      console.error(e);
      setSaveError("failed");
    } finally {
      stopAt(at);
      setSaving(null);
    }
  };

  /** 前から後まで再生しながら録画する。録画中にもう一度押すか、ほかの操作で再生が止まると取りやめる。 */
  const onSaveVideo = async () => {
    if (!viewer) return;
    if (saving === "video") return stopAt(pos.current);
    if (saving) return;
    setSaveOpen(false);
    const type = videoType();
    if (!type) return setSaveError("unsupported");
    setSaving("video");
    setSaveError(null);
    // 隠れたタブでは描画が止まり、止まったままの動画になる
    let hidden = false;
    const onHide = () => {
      if (!document.hidden) return;
      hidden = true;
      run.current++;
    };
    document.addEventListener("visibilitychange", onHide);
    try {
      // 1 コマ目から「前」の状態と、その段階の名前が写るように
      stopAt(0);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const playAll = async () => {
        const finished = await new Promise<boolean>((resolve) => play(0, resolve));
        if (!finished) return false;
        const id = run.current;
        await new Promise((resolve) => setTimeout(resolve, END_MS));
        return id === run.current;
      };
      await recordVideo(viewer, type, () => captionRef.current, playAll, s.id);
      if (hidden) {
        stopAt(pos.current);
        setSaveError("hidden");
      }
    } catch (e) {
      console.error(e);
      setSaveError("failed");
    } finally {
      document.removeEventListener("visibilitychange", onHide);
      setSaving(null);
    }
  };

  // ---------------------------------------------------------------- キーボード

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (controlUses(e.target, e.key)) return;
      // ヘルプや全体へのコメントを開いている間は、後ろの画面を動かさない
      if (document.querySelector("dialog[open]") && !(help.current?.open && e.key === "?")) return;
      const act = (() => {
        switch (e.key) {
          case " ":
            return togglePlay;
          case "ArrowLeft":
            return () => showNext(-1);
          case "ArrowRight":
            return () => showNext(1);
          case "ArrowUp":
          case "[":
            return () => goBy(-1);
          case "ArrowDown":
          case "]":
            return () => goBy(1);
          case "/":
            return search.current?.offsetParent ? () => search.current?.focus() : null;
          case "?":
            return openHelp;
          default:
            return null;
        }
      })();
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, showNext, goBy, openHelp]);

  const related = useMemo(() => ({ operations: relatedScenarios(s.id), ...classificationLinks(s.id) }), [s.id]);
  const linked = [
    { title: t("Used for", "この分類の対象"), list: related.classifies },
    { title: s.category === "surgery" ? t("Treats, and other operations", "対象の疾患・ほかの術式") : t("Operations for this", "この症例の手術"), list: related.operations, category: s.category === "surgery" },
    { title: related.classifies.length ? t("Other classifications", "同じ対象のほかの分類") : t("Classifications", "この症例の分類"), list: related.classifications },
  ];
  const onRelated = (e: ReactMouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goTo(id);
  };

  // マウスや指で押したボタンにフォーカスを残さない (続けてスペースで再生できるように)。キーボードで押したときは残す
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = document.activeElement;
      if (e.detail > 0 && el instanceof HTMLElement && el.matches("a, button, input[type=checkbox], input[type=range]")) el.blur();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div className="cases">
      <CaseList selected={s.id} hrefFor={hrefFor} onSelect={goTo} orderRef={order} searchRef={search} open={comments.openByTarget} asked={params.has("list")} query={params.get("q")} />
      <div className="case-stage">
        <div className="case-view" ref={stage}>
          <AtlasCanvas groups={firstGroups} onReady={onReady} poster={ogImage(s.id).url} still={caseSheet("", s.id)[locale]} />
          {loadFailed && (
            <div className="canvas-status">
              <span role="alert">{t("The 3D models could not be loaded. Please reload the page.", "3D モデルを読み込めませんでした。ページを開き直してください。")}</span>
            </div>
          )}
          <div className="phase-badge">
            {phaseText}
          </div>
          <div className="touch-hint small">{t("Swipe sideways to rotate, pinch to zoom", "横になぞると回転、2 本指で拡大")}</div>
        </div>
        <div className="case-controls">
          <div className="scrub">
            <button className="play" disabled={!viewer} onClick={togglePlay}>
              <Icon name={mode === "playing" ? "pause" : "play"} /> {mode === "playing" ? t("Pause", "一時停止") : t("Play", "再生")}
            </button>
            <button className={mode === "before" ? "phase active" : "phase"} disabled={!viewer} title={tx.beforeLabel} aria-pressed={mode === "before"} onClick={() => show(0)}>
              {tx.beforeLabel}
            </button>
            <input
              ref={slider}
              type="range"
              min={0}
              max={100}
              step="any"
              defaultValue={0}
              disabled={!viewer}
              aria-label={t("Position between before and after", "前と後の間の位置")}
              onChange={(e) => onSlide(Number(e.target.value) / 100)}
            />
            <button className={mode === "after" ? "phase active" : "phase"} disabled={!viewer} title={tx.afterLabel} aria-pressed={mode === "after"} onClick={() => show(1)}>
              {tx.afterLabel}
            </button>
            <output ref={percent} aria-live="off">0%</output>
          </div>
          {steps && (
            <ol className="steps" aria-label={s.classification ? t("Types", "型") : t("Steps of the operation", "手術の手順")}>
              {steps.map((label, i) => {
                const current = mode !== "before" && step === i;
                return (
                  <li key={label}>
                    <button className={current ? "active" : undefined} disabled={!viewer} aria-current={current ? "step" : undefined} title={label} onClick={() => show((i + 1) / moves)}>
                      {!s.classification && <span>{i + 1}</span>} {label}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="tools">
            <div className="tool-group">
              <span className="tool-label"><Icon name="view" /> {t("View", "視点")}</span>
              <div className="segmented" role="group" aria-label={t("View direction", "視点")}>
                {VIEW_BUTTONS.map((b) => (
                  <button key={b.view} onClick={() => setView(b.view)}>{t(b.en, b.ja)}</button>
                ))}
              </div>
              <button onClick={fit} title={t("Fit the bones to the window", "骨を画面に収める")}><Icon name="fit" /> {t("Fit", "合わせる")}</button>
              <label className="toggle" title={t("Show the labels, measured values and measurement lines. Saved pictures and videos follow this", "部品の名前・計測値・作図の線を見せる。保存する画像と動画も同じになる")}>
                <input type="checkbox" checked={annotated} onChange={(e) => setAnnotated(e.target.checked)} /> {t("Text and lines", "文字と線")}
              </label>
            </div>
            <div className="tool-group">
              <button className="shortcut-help" onClick={openHelp} title={t("Keyboard shortcuts (?)", "キーボード操作 (?)")} aria-label={t("Keyboard shortcuts", "キーボード操作")}><Icon name="keyboard" /></button>
              <div className="save" ref={saveBox}>
                {saving === "video" ? (
                  <button className="recording" onClick={onSaveVideo}><Icon name="stop" /> {t("Recording… (cancel)", "録画中… (中止)")}</button>
                ) : (
                  <button ref={saveButton} className="primary" disabled={!viewer} aria-expanded={saveOpen} aria-controls="save-menu" onClick={() => setSaveOpen(!saveOpen)}>
                    <Icon name="save" /> {saving ? t("Saving…", "保存中…") : t("Save", "保存")}
                  </button>
                )}
                {saveOpen && (
                  <div className="save-menu" id="save-menu" role="group" aria-label={t("Save", "保存")}>
                    <section>
                      <h3>{t("Picture (PNG)", "画像 (PNG)")}</h3>
                      <label>
                        {t("Size", "大きさ")}
                        <select value={imageWidth ?? ""} onChange={(e) => setImageWidth((Number(e.target.value) || null) as ImageWidth)}>
                          <option value="">{t("As on screen", "画面のまま")}</option>
                          <option value="1920">16:9 (1920 × 1080)</option>
                          <option value="3840">16:9 (3840 × 2160)</option>
                        </select>
                      </label>
                      <label title={t("Leave out the background and the title. The credit stays", "背景と題名を入れない。クレジットは残る")}>
                        {t("Transparent background", "背景を透過")}
                        <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />
                      </label>
                      <button disabled={!viewer || saving !== null} onClick={onSaveImage}>
                        <Icon name="image" /> {t("Save this view", "今の画面を保存")}
                      </button>
                      <button disabled={!viewer || saving !== null} onClick={onSaveSheet} title={t("Every stage side by side in one 16:9 picture", "すべての段階を 16:9 の 1 枚に並べる")}>
                        <Icon name="sheet" /> {s.classification ? t("Save all types in one", "全部の型を 1 枚に") : steps ? t("Save all steps in one", "全部の手順を 1 枚に") : t("Save before and after in one", "前後を 1 枚に")}
                      </button>
                    </section>
                    <section>
                      <h3>{t("Slides (PowerPoint)", "スライド (PowerPoint)")}</h3>
                      <a className="save-link" href={`/media/${s.id}/${slidesFile(locale)}`} download title={t("The summary, a slide for each stage and the key points. The text can be edited", "説明・段階ごとの図・要点のスライド。文字は後から直せる")}>
                        <Icon name="slides" /> {t("Download the slides", "スライドをダウンロード")}
                      </a>
                    </section>
                    <section>
                      <h3>{t("3D model (GLB)", "3D モデル (GLB)")}</h3>
                      <button disabled={!viewer || saving !== null} onClick={onSaveModel} title={t("Only what is on screen, without text and lines. In PowerPoint: Insert > 3D Models", "見えている範囲だけ。文字と線は入らない。PowerPoint では「挿入」→「3D モデル」")}>
                        <Icon name="model" /> {t("Save this shape in 3D", "今の形を 3D で保存")}
                      </button>
                    </section>
                    <section>
                      <h3>{t("Video", "動画")}</h3>
                      <button disabled={!viewer || saving !== null} onClick={onSaveVideo} title={t("Play from before to after and download it as a video", "前から後まで再生して動画で保存")}>
                        <Icon name="video" /> {t("Play and save a video", "再生して動画を保存")}
                      </button>
                    </section>
                    <section>
                      <h3>{t("Credit to put next to it", "添えるクレジット")}</h3>
                      <button onClick={onCopyCredit}>
                        <Icon name={credit?.ok ? "check" : "copy"} /> {credit?.ok ? t("Copied", "コピーしました") : t("Copy the credit line", "クレジット文をコピー")}
                      </button>
                      {credit && (
                        <p className="credit-text small" role="status">
                          <b>{credit.ok ? t("Copied:", "コピーしました:") : t("Select and copy:", "選んでコピーしてください:")}</b> <span>{credit.text}</span>
                        </p>
                      )}
                    </section>
                  </div>
                )}
              </div>
            </div>
          </div>
          {saveError && (
            <p className="save-error small" role="alert">
              {saveError === "unsupported"
                ? t("This browser cannot record video. Try a recent Chrome, Edge or Safari.", "このブラウザでは動画を保存できません。新しい Chrome・Edge・Safari で試してください。")
                : saveError === "hidden"
                  ? t("Recording stopped because the tab was hidden. Keep it open while recording.", "タブが隠れたため録画を中止しました。録画中は開いたままにしてください。")
                  : t("Could not save. Please try again.", "保存できませんでした。もう一度試してください。")}
            </p>
          )}
        </div>
      </div>
      <aside className="case-info">
        {url.id && !known && (
          <p className="notice" role="status">
            {t(`There is no case “${url.id}”. Showing another one.`, `「${url.id}」という症例はありません。別の症例を表示しています。`)}
          </p>
        )}
        <nav className="case-nav" aria-label={t("Other cases", "ほかの症例")}>
          <button onClick={() => goBy(-1)} title={t("Previous case (↑)", "前の症例 (↑)")}><Icon name="previous" /> {t("Previous case", "前の症例")}</button>
          <button onClick={() => goBy(1)} title={t("Next case (↓)", "次の症例 (↓)")}>{t("Next case", "次の症例")} <Icon name="next" /></button>
        </nav>
        <div className="muted">
          {CATEGORY_NAME[locale][s.category]}
          {s.topic && <> · {TOPIC_NAME[locale][s.topic]}</>} · {REGION_NAME[locale][s.region]}
          {s.classification && <b className="mark">{t("Types", "分類")}</b>}
        </div>
        <h1>{tx.name}</h1>
        <div className="muted small">{locale === "ja" ? s.text.en.name : s.text.ja.name}</div>
        {linked.map(({ title, list, category }) => list.length > 0 && (
          <div className="related" key={title}>
            <h2>{title}</h2>
            <ul>
              {list.map((r) => (
                <li key={r.id}>
                  <a href={hrefFor(r.id)} onClick={(e) => onRelated(e, r.id)}>{scenarioText(r, locale).name}</a>
                  {category && <span className="muted small"> {CATEGORY_NAME[locale][r.category]}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Comments page="/cases" target={s.id} context={context} comments={comments} />
        <p>{tx.summary}</p>
        {legend.length > 0 && (
          <ul className="legend muted small" aria-label={t("What the colors mean", "色の意味")}>
            {legend.map((x) => (
              <li key={x.name.en}>
                {/* 椎間板の信号の段階のように、濃淡で何色もあるものは一部だけ */}
                {x.colors.slice(0, 4).map((c) => <i key={c} className={x.line && "line"} style={{ background: c }} />)}
                {x.name[locale]}
              </li>
            ))}
          </ul>
        )}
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
        <h2>{t("Key points", "要点")}</h2>
        <ul className="points">
          {tx.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {tx.assumptions && (
          <>
            <h2>{t("Estimated values (no source)", "推定値 (出典なし)")}</h2>
            <ul className="points muted small">
              {tx.assumptions.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        )}
        <References key={s.id} id={s.id} />
        <h2>{t("Put this case on a page", "この症例をページに載せる")}</h2>
        <CodeBlock code={embedCode(s.id)} small />
        <p className="muted small">{t("Where only a link or an iframe can go in (Notion, Google Sites, Moodle):", "リンクか iframe しか貼れない所 (Notion、Google サイト、Moodle など):")}</p>
        <CodeBlock code={SITE + embedPath(s.id)} small />
        <p className="muted small">
          {t("Or give this page’s URL to an AI agent and ask for it. ", "この URL を AI エージェントに渡して頼むこともできます。")}
          <a href="/llms.txt">llms.txt</a>
          {" · "}
          <a href={dataPath(s.id)}>{t("This case as JSON", "この症例の JSON")}</a>
          {" · "}
          <a href={DATA_PAGE}>{t("What the fields mean", "項目の説明")}</a>
        </p>
        <p className="muted small">
          {t(
            "Schematic for teaching: one BodyParts3D skeleton deformed by rules. Not for diagnosis or surgical planning.",
            "教育用の模式図。形は BodyParts3D の 1 体を変形したもので、診断・手術計画には使えない。",
          )}
        </p>
      </aside>
      <dialog ref={help} className="help" aria-labelledby="help-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <h2 id="help-title">{t("Keyboard shortcuts", "キーボード操作")}</h2>
          <dl>
            {SHORTCUTS.map((k) => (
              <div key={k.en}>
                <dt>{k.keys.map((x) => <kbd key={x}>{x}</kbd>)}</dt>
                <dd>{t(k.en, k.ja)}</dd>
              </div>
            ))}
          </dl>
          <button onClick={() => help.current?.close()}>{t("Close", "閉じる")}</button>
        </div>
      </dialog>
    </div>
  );
}

/** フォーカスのある部品が自分で使うキーか。使うキーは横取りしない。 */
function controlUses(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.matches("textarea, select")) return true;
  if (target instanceof HTMLInputElement) {
    if (target.type === "checkbox") return key === " ";
    if (target.type === "range") return key.startsWith("Arrow") || key === " ";
    return true;
  }
  return target.closest("button, summary, a") !== null && (key === " " || key === "Enter");
}

/** 前と後の両方が収まるようにカメラを合わせる。骨の指定がなければ大腿骨以外の表示中の骨 */
function frameScenario(v: AtlasViewer, s: Scenario) {
  const bones = s.focus ?? v.loadedBones.filter((b) => v.isBoneVisible(b) && !b.startsWith("femur"));
  v.frameScenes(scenarioStages(s), bones, frameMargin(s));
}

function fmt(m: Scenario["measures"][number], v: number | undefined) {
  return v === undefined || !Number.isFinite(v) ? "–" : formatMeasure(m, v);
}
