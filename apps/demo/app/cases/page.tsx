"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORY_NAME, formatMeasure, measureLabel, measureName, REGION_NAME, SCENARIO_BY_ID, scenarioStages, scenarioText, stageAt, type Scenario } from "bone-atlas";
import type { AtlasViewer, ViewName } from "bone-atlas/three";
import { AtlasCanvas, useLiveValue } from "@/components/AtlasCanvas";
import { CaseList } from "@/components/CaseList";
import { Comments } from "@/components/Comments";
import { ALL_CASE_IDS } from "@/lib/caseSearch";
import { embedCode, formatPhase, readCaseUrl, shareUrl, writeCaseUrl } from "@/lib/caseUrl";
import { useLocale } from "@/lib/i18n";
import { download, stagePng } from "@/lib/snapshot";

const ALL_GROUPS = ["pelvis", "femur", "lumbar", "thoracic", "cervical"];
const DEFAULT_ID = "degenerative-spondylolisthesis";
const PLAY_MS = 2200;
/** 手順のある術式: 1 段階の動きと、次の段階へ進む前に止めて見せる時間 */
const STEP_MS = 1500;
const STEP_PAUSE_MS = 700;
/** 再生の前に「前」の状態を見せておく時間 */
const HOLD_MS = 600;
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
  { keys: ["F"], en: "Presentation mode (full screen)", ja: "発表モード (全画面)" },
  { keys: ["Esc"], en: "Leave presentation mode", ja: "発表モードを終える" },
  { keys: ["/"], en: "Search the list", ja: "一覧を検索" },
  { keys: ["?"], en: "This help", ja: "このヘルプ" },
];

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
/** ease の逆: 途中から再生を続けるときの時刻 */
const easeInverse = (e: number) => (e < 0.5 ? Math.sqrt(e / 2) : 1 - Math.sqrt((1 - e) / 2));

export default function CasesPage() {
  return (
    <Suspense>
      <Cases />
    </Suspense>
  );
}

function Cases() {
  // 症例・埋め込みは URL が正。戻る・進むでも追従する
  const params = useSearchParams();
  const url = useMemo(() => readCaseUrl(params), [params]);
  const { embed } = url;
  // URL への反映は少し遅れて届くので、チェック欄がすぐ変わるように state も持つ
  const [loop, setLoop] = useState(url.loop);
  useEffect(() => setLoop(url.loop), [url]);
  const { locale, t } = useLocale();
  const [viewer, setViewer] = useState<AtlasViewer | null>(null);
  const [mode, setMode] = useState<Mode>("before");
  /** 途中で見せている段階 (何番目の動きの途中・終わりか) */
  const [step, setStep] = useState(0);
  const [snap, setSnap] = useState<{ before?: number[]; after?: number[] }>({});
  const [presenting, setPresenting] = useState(false);
  const [idle, setIdle] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const root = useRef<HTMLDivElement>(null);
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
  // 側面から見るとき、腸骨が腰椎に重なるので半透明にする
  const s = useMemo<Scenario>(() => {
    const lateral = (base.view === "right" || base.view === "left") && base.groups.includes("pelvis");
    if (!lateral) return base;
    const dress = (spec: Scenario["before"]) => ({ ...spec, ghost: [...(spec.ghost ?? []), "hip_R", "hip_L"] });
    return { ...base, before: dress(base.before), after: dress(base.after), steps: base.steps?.map(dress) };
  }, [base]);
  const stages = useMemo(() => scenarioStages(s), [s]);
  /** 動きの数 (手順がなければ 1) */
  const moves = stages.length - 1;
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

  const say = useCallback((text: string) => setToast(text), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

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
    (from = 0) => {
      const id = ++run.current;
      seek(from);
      setMode("playing");
      const ms = moves > 1 ? STEP_MS : PLAY_MS;
      // 段階の終わりで止めていたら、次の段階から始める
      let move = Math.min(moves - 1, Math.floor(from * moves + 0.005));
      let k0 = easeInverse(Math.max(0, from * moves - move));
      let hold = from > 0 ? 0 : HOLD_MS;
      let t0: number | null = null;
      const frame = (now: number) => {
        if (id !== run.current) return;
        t0 ??= now;
        const k = Math.min(1, k0 + Math.max(0, now - t0 - hold) / ms);
        if (k > k0) seek((move + ease(k)) / moves);
        if (k >= 1) {
          if (++move >= moves) return setMode("after");
          [k0, hold, t0] = [0, STEP_PAUSE_MS, now];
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
    const u = readCaseUrl(new URLSearchParams(window.location.search));
    for (const g of ALL_GROUPS) viewer.setGroupVisible(g, s.groups.includes(g));
    for (const b of s.hidden ?? []) viewer.setBoneVisible(b, false);
    // 表の前・後の値は先に両方測っておく (途中や後から開いたリンクでもそろうように)
    viewer.applyScene(s.after);
    const after = read(viewer, s);
    viewer.applyScene(s.before);
    setSnap({ before: read(viewer, s), after });
    viewer.setSection(s.section ?? null);
    viewer.setView(u.view ?? s.view);
    fit();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !u.loop;
    if (u.phase !== null) stopAt(u.phase);
    else if (still) stopAt(0);
    else play();
    if (!u.id) writeCaseUrl({ id: s.id });
    return () => {
      run.current++;
    };
  }, [viewer, s, read, fit, stopAt, play]);

  // ループ再生 (スライド埋め込み用)
  useEffect(() => {
    if (!viewer || !loop || mode !== "after") return;
    const timer = setTimeout(() => play(), 2500);
    return () => clearTimeout(timer);
  }, [viewer, loop, mode, play]);

  const live = useLiveValue(useMemo(() => (viewer ? () => read(viewer, s) : null), [viewer, s, read]), 100);

  // ---------------------------------------------------------------- 症例の切り替え

  const goTo = useCallback(
    (id: string) => {
      clearTimeout(urlTimer.current);
      if (readCaseUrl(new URLSearchParams(window.location.search)).id === id) return play();
      // 位置と視点は症例ごとのもの。ループ・埋め込み・言語は引き継ぐ
      writeCaseUrl({ id, phase: null, view: null }, "push");
    },
    [play],
  );

  const goBy = useCallback(
    (step: 1 | -1) => {
      const ids = order.current;
      const now = readCaseUrl(new URLSearchParams(window.location.search)).id ?? DEFAULT_ID;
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
      p.set("id", id);
      p.delete("phase");
      p.delete("view");
      return `/cases?${p}`;
    },
    [params],
  );

  // ---------------------------------------------------------------- 発表モード

  const setPresentation = useCallback((on: boolean) => {
    setPresenting(on);
    // 全画面にできない環境 (iPhone、許可のない iframe) でも、画面いっぱいの表示にはなる
    if (on) root.current?.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setPresenting(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // 発表モードでは、しばらく触らなければ操作部を隠す
  useEffect(() => {
    if (!presenting) return;
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), 3000);
    };
    wake();
    const events = ["pointermove", "pointerdown", "focusin"] as const;
    for (const e of events) window.addEventListener(e, wake);
    return () => {
      clearTimeout(timer);
      setIdle(false);
      for (const e of events) window.removeEventListener(e, wake);
    };
  }, [presenting]);

  // ---------------------------------------------------------------- ステージの操作

  // 大きさが変わったら (発表モード・画面の回転) 合わせ直す。利用者が動かした視点はそのままにする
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
      if (!presenting && !e.ctrlKey && window.matchMedia(NARROW).matches) e.stopPropagation();
    };
    el.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => el.removeEventListener("wheel", onWheel, { capture: true });
  }, [presenting]);

  const setView = (view: ViewName) => {
    viewer?.setView(view);
    writeCaseUrl({ view });
  };

  const toggleLoop = (on: boolean) => {
    setLoop(on);
    writeCaseUrl({ loop: on ? "1" : null });
  };

  // ---------------------------------------------------------------- 共有・保存

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      say(done);
    } catch {
      // クリップボードが使えない環境では、手で写せるように見せる
      window.prompt(t("Copy this text", "この文字列をコピー"), text);
    }
  };
  // 位置・視点・ループはアドレスバーに入っている。再生したあとのリンクは、開いたときも再生する
  const shared = { id: s.id, lang: locale };
  const copyLink = () => copy(shareUrl({ ...shared, embed: null }), t("Link copied", "リンクをコピーしました"));
  const copyEmbed = () => copy(embedCode(shareUrl({ ...shared, embed: "1" }), tx.name), t("Embed code copied", "埋め込みコードをコピーしました"));

  const steps = moves > 1 ? tx.steps : undefined;
  const phaseText =
    mode === "before" ? tx.beforeLabel : mode === "after" ? tx.afterLabel : steps ? `${step + 1}/${moves} ${steps[step]}` : `${tx.beforeLabel} → ${tx.afterLabel}`;

  const savePng = async () => {
    if (!viewer) return;
    try {
      const caption = !steps && (mode === "playing" || mode === "between") ? `${phaseText} (${Math.round(pos.current * 100)}%)` : phaseText;
      download(await stagePng(viewer, `${tx.name} — ${caption}`), `bone-atlas-${s.id}-${formatPhase(pos.current)}.png`);
      say(t("Image saved, with labels and the required credit", "ラベルと必須のクレジットを入れて画像を保存しました"));
    } catch (e) {
      say(t(`Could not save the image: ${e}`, `画像を保存できませんでした: ${e}`));
    }
  };

  const openHelp = useCallback(() => {
    const d = help.current;
    if (d?.open) d.close();
    else d?.showModal();
  }, []);

  // ---------------------------------------------------------------- キーボード

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (controlUses(e.target, e.key)) return;
      if (help.current?.open && e.key !== "?") return;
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
          case "f":
          case "F":
            return () => setPresentation(!presenting);
          case "Escape":
            return presenting ? () => setPresentation(false) : null;
          case "/":
            return !presenting && search.current?.offsetParent ? () => search.current?.focus() : null;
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
  }, [togglePlay, showNext, goBy, presenting, setPresentation, openHelp]);

  // マウスや指で押したボタンにフォーカスを残さない (続けてスペースで再生できるように)。キーボードで押したときは残す
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = document.activeElement;
      if (e.detail > 0 && el instanceof HTMLElement && el.matches("a, button, input[type=checkbox], input[type=range]")) el.blur();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const className = ["cases", embed && "embed", presenting && "presenting", presenting && idle && "idle"].filter(Boolean).join(" ");

  return (
    <div className={className} ref={root}>
      {!embed && <CaseList selected={s.id} hrefFor={hrefFor} onSelect={goTo} orderRef={order} searchRef={search} />}
      <div className="case-stage">
        <div className="case-view" ref={stage}>
          <AtlasCanvas groups={ALL_GROUPS} onReady={onReady} />
          <div className="phase-badge">
            {presenting && <div className="phase-title">{tx.name}</div>}
            {phaseText}
          </div>
          <div className="touch-hint small">{t("Swipe sideways to rotate, pinch to zoom", "横になぞると回転、2 本指で拡大")}</div>
        </div>
        <div className="case-controls">
          <div className="scrub">
            <button className="play" disabled={!viewer} onClick={togglePlay}>
              {mode === "playing" ? t("Pause", "一時停止") : t("Play", "再生")}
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
            <ol className="steps" aria-label={t("Steps of the operation", "手術の手順")}>
              {steps.map((label, i) => {
                const current = mode !== "before" && step === i;
                return (
                  <li key={label}>
                    <button className={current ? "active" : undefined} disabled={!viewer} aria-current={current ? "step" : undefined} title={label} onClick={() => show((i + 1) / moves)}>
                      <span>{i + 1}</span> {label}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="tools">
            <div className="row" role="group" aria-label={t("View direction", "視点")}>
              {VIEW_BUTTONS.map((b) => (
                <button key={b.view} onClick={() => setView(b.view)}>{t(b.en, b.ja)}</button>
              ))}
              <button onClick={fit}>{t("Fit", "合わせる")}</button>
            </div>
            <div className="row">
              <button onClick={() => goBy(-1)} title={t("Previous case (↑)", "前の症例 (↑)")}>{t("Previous", "前の症例")}</button>
              <button onClick={() => goBy(1)} title={t("Next case (↓)", "次の症例 (↓)")}>{t("Next", "次の症例")}</button>
              <label className="small">
                <input type="checkbox" checked={loop} onChange={(e) => toggleLoop(e.target.checked)} /> {t("Loop", "ループ")}
              </label>
              <button aria-pressed={presenting} onClick={() => setPresentation(!presenting)} title={t("Presentation mode (F)", "発表モード (F)")}>
                {presenting ? t("Exit", "終了") : t("Present", "発表")}
              </button>
              <button onClick={openHelp} title={t("Keyboard shortcuts (?)", "キーボード操作 (?)")} aria-label={t("Keyboard shortcuts", "キーボード操作")}>?</button>
            </div>
          </div>
        </div>
        {presenting && <div className="stage-credit">3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International</div>}
      </div>
      <aside className="case-info">
        {url.id && !known && (
          <p className="notice" role="status">
            {t(`There is no case “${url.id}”. Showing another one.`, `「${url.id}」という症例はありません。別の症例を表示しています。`)}
          </p>
        )}
        <div className="muted">
          {CATEGORY_NAME[locale][s.category]} · {REGION_NAME[locale][s.region]}
        </div>
        <h1>{tx.name}</h1>
        <div className="muted small">{locale === "ja" ? s.text.en.name : s.text.ja.name}</div>
        <p>{tx.summary}</p>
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
        <h3>{t("Share", "共有")}</h3>
        <div className="row">
          <button onClick={copyLink}>{t("Copy link", "リンクをコピー")}</button>
          <button onClick={copyEmbed}>{t("Copy embed code", "埋め込みコードをコピー")}</button>
          <button disabled={!viewer} onClick={savePng}>{t("Save PNG", "PNG を保存")}</button>
        </div>
        <p className="muted small">
          {t(
            "Links keep the case, the position you stopped at, the view you picked, loop and language, but not a view turned by hand. The PNG is twice the stage size, with labels and the required BodyParts3D credit.",
            "リンクには症例・止めた位置・選んだ視点・ループ・言語が入る (手で回した向きは入らない)。PNG はステージの 2 倍の大きさで、ラベルと必須の BodyParts3D のクレジットが入る。",
          )}
        </p>
        {!embed && <Comments page="/cases" target={s.id} />}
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
      <div className="toast" role="status">{toast && <span>{toast}</span>}</div>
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
  v.frameScenes(scenarioStages(s), bones, s.focus ? 1.25 : 1.05);
}

function fmt(m: Scenario["measures"][number], v: number | undefined) {
  return v === undefined || !Number.isFinite(v) ? "–" : formatMeasure(m, v);
}
