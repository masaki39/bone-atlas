import { createAtlas, type Atlas, type InlineModels } from "./atlas";
import { DEFAULT_LOCALE, type Locale } from "./i18n";
import { clearsSight, displayScenario, frameMargin, SCENARIO_BY_ID, scenarioStages, scenarioText, stageAt, type ScenarioView } from "./scenarios";
import { AtlasViewer } from "./three/viewer";
import type { LandmarkOverrides, Manifest } from "./types";

const VIEWS: ScenarioView[] = ["anterior", "posterior", "right", "left", "superior", "inferior"];
const CREDIT = "bone-atlas.masaki39.net (CC BY 4.0) · 3D models: BodyParts3D, © The Database Center for Life Science (CC BY 4.0)";
const NOTE = { en: "Schematic for teaching. Not for diagnosis or surgical planning.", ja: "教育用の模式図。診断・手術計画には使えない。" };
const STYLE = `:host{display:block;position:relative;height:480px;background:#0f1216;color:#fff;font:14px/1.4 system-ui,sans-serif;overflow:hidden}
:host([hidden]){display:none}
#view{position:absolute;inset:0}
#view canvas{touch-action:pan-y !important}
#still{display:none}
@media print{#still:not([hidden]){display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#still:not([hidden])~*{display:none}}
#label{position:absolute;left:10px;top:10px;padding:4px 10px;border-radius:6px;background:#000a;font-weight:600;pointer-events:none}
#label:empty,:host([plain]) #label:not(.notice){display:none}
#credit{position:absolute;left:0;bottom:0;padding:2px 8px;font-size:10px;color:#c4cad1;background:#0009;pointer-events:none}`;

/** 同時に動かしておく数。ブラウザの WebGL の上限 (Chrome で 16) を超えると古いものから消えるので、見えていないものを片付ける */
const LIVE = 6;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * `<bone-atlas case="pso">`: シナリオを 1 つ表示する要素を登録する。
 *   case   シナリオの ID
 *   phase  before / after / 0–100 (途中の百分率)。省略すると前から後へ再生する
 *   view   anterior / posterior / left / right / superior / inferior
 *   lang   en / ja (省略するとページの lang)
 *   loop   付けると繰り返し再生する
 *   plain  付けると、文字 (症例の名前・部品の名前・計測値) と作図の線を消して絵だけにする。クレジットは残る
 * 画面の近くに来てから読み込み、見えてから再生する (隠れたスライドの中にあれば、開いたときに始まる)。また見えると、はじめから再生する。
 * window.BONE_ATLAS_DATA (data.js) があればそれを使い、ネットワークには出ない。なければ load() で読む。
 * picture は、3D を描けない環境 (WebGL が使えない) と印刷 (PDF) で代わりに見せる画像の URL。phase は before と after、ほかはすべての段階。
 */
export function defineBoneAtlas(load: () => Promise<Atlas>, picture?: (id: string, locale: Locale, phase: "before" | "after" | "all") => string): void {
  if (typeof customElements === "undefined" || customElements.get("bone-atlas")) return;
  let shared: Promise<Atlas> | undefined;
  const atlas = () => {
    const data = (globalThis as { BONE_ATLAS_DATA?: { manifest: Manifest; models: InlineModels; overrides?: LandmarkOverrides } }).BONE_ATLAS_DATA;
    shared ??= data ? Promise.resolve(createAtlas(data.manifest, data.models, data.overrides)) : load();
    // 失敗は覚えておかない (次の要素や付け直しで読み直せるように)
    shared.catch(() => (shared = undefined));
    return shared;
  };

  /** ビューアを持っている要素。見えた順 */
  const live: BoneAtlasElement[] = [];
  const watch = (margin: string, on: (el: BoneAtlasElement, inside: boolean) => void) =>
    typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => entries.forEach((e) => on(e.target as BoneAtlasElement, e.isIntersecting)), { rootMargin: margin });
  const near = watch("400px", (el, inside) => el.setNear(inside));
  const seen = watch("-5%", (el, inside) => el.setSeen(inside));

  class BoneAtlasElement extends HTMLElement {
    static observedAttributes = ["case", "phase", "view", "lang", "loop", "plain"];
    /** 中で使っているビューア。画面の近くに来るまでと、離れて片付けたあとは undefined */
    viewer?: AtlasViewer;
    private run = 0;
    private queued = false;
    private near = !near;
    private seen = !seen;
    /** 画面の近くに来たら始める (まだ始めていない、片付けた、失敗した) */
    private asleep = true;
    private playing = 0;
    private replay?: () => void;

    constructor() {
      super();
      // 長いページでは、図の上のホイールでもページが送られるようにする (Ctrl か ⌘ を押しながらとピンチは拡大。送る先のないページではホイールだけで拡大。iframe の中では、外のページが送られる)
      const zoom = (on: (e: WheelEvent) => boolean) => (e: WheelEvent) => {
        if (this.viewer) this.viewer.controls.enableZoom = on(e);
      };
      const scrolls = () => {
        const page = document.scrollingElement;
        return window !== window.parent || (!!page && page.scrollHeight > page.clientHeight + 1);
      };
      this.addEventListener("wheel", zoom((e) => e.ctrlKey || e.metaKey || !scrolls()), { capture: true, passive: true });
      this.addEventListener("wheel", zoom(() => true), { passive: true });
    }

    connectedCallback() {
      // 高さが決まらないと、並んだ要素がすべて画面の近くにあることになるので、枠を先に作る
      const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
      if (!root.firstChild) root.innerHTML = `<style>${STYLE}</style><img id="still" loading="lazy" alt="" hidden><div id="view"></div><div id="label" role="status"></div><div id="credit"></div>`;
      near?.observe(this);
      seen?.observe(this);
      this.update();
    }
    attributeChangedCallback() {
      this.update();
    }
    disconnectedCallback() {
      near?.unobserve(this);
      seen?.unobserve(this);
      this.near = !near;
      this.seen = !seen;
      this.sleep();
    }

    /** @internal */
    setNear(near: boolean) {
      this.near = near;
      if (near && this.asleep) this.update();
    }
    /** @internal */
    setSeen(seen: boolean) {
      if (seen === this.seen) return;
      this.seen = seen;
      this.playing++;
      if (seen) this.replay?.();
    }

    private sleep() {
      this.run++;
      this.playing++;
      this.replay = undefined;
      this.asleep = true;
      this.viewer?.dispose();
      this.viewer = undefined;
      const i = live.indexOf(this);
      if (i >= 0) live.splice(i, 1);
    }

    /** いちばん新しく使ったものにして、多すぎる分は、画面から離れたものを古い順に片付ける */
    private keep() {
      const i = live.indexOf(this);
      if (i >= 0) live.splice(i, 1);
      live.push(this);
      for (const el of [...live]) if (live.length > LIVE && !el.near) el.sleep();
    }

    /** 属性をいくつか続けて変えても、描き直しは 1 回にする */
    private update() {
      if (this.queued) return;
      this.queued = true;
      queueMicrotask(() => {
        this.queued = false;
        if (this.isConnected) this.setStill();
        if (this.isConnected && this.near) this.start().catch((e) => this.fail(e));
      });
    }

    private locale(): Locale {
      return (this.getAttribute("lang") || document.documentElement.lang || DEFAULT_LOCALE).startsWith("ja") ? "ja" : "en";
    }

    /** 印刷のときだけ見せる画像。WebGL の画面は PDF に写らず、画面から離れたものは描いてもいない。ふだんは読み込まない (隠れた lazy の画像を、ブラウザは印刷のときに読む) */
    private setStill() {
      const img = this.shadowRoot!.getElementById("still") as HTMLImageElement;
      const id = this.getAttribute("case") ?? "";
      const phase = this.getAttribute("phase");
      img.hidden = !picture || !SCENARIO_BY_ID[id];
      img.onerror = () => (img.hidden = true);
      if (!img.hidden) img.src = picture!(id, this.locale(), phase === "before" || phase === "after" ? phase : "all");
    }

    private fail(e: unknown) {
      console.error(e);
      this.asleep = true;
      const label = this.shadowRoot?.getElementById("label");
      if (label) label.className = "notice";
      if (label) label.textContent = e instanceof Error ? e.message : String(e);
    }

    private async start() {
      const run = ++this.run;
      const stale = () => run !== this.run;
      this.asleep = false;
      this.playing++;
      this.replay = undefined;
      const locale = this.locale();
      const root = this.shadowRoot!;
      const label = root.getElementById("label")!;
      root.getElementById("credit")!.textContent = `${CREDIT} · ${NOTE[locale]}`;

      const id = this.getAttribute("case") ?? "";
      const s = SCENARIO_BY_ID[id];
      if (!s) throw new Error(id ? `unknown case: ${id}` : 'set the case attribute, e.g. <bone-atlas case="pso">');
      try {
        this.viewer ??= new AtlasViewer(root.getElementById("view")!, { background: null, locale });
      } catch (e) {
        console.error(e);
        label.className = "notice";
        label.textContent = locale === "ja" ? "このブラウザでは 3D を表示できません (WebGL が使えません)" : "This browser cannot show 3D (WebGL is off)";
        if (!picture) return;
        const img = document.createElement("img");
        img.alt = scenarioText(s, locale).name;
        img.style.cssText = "width:100%;height:calc(100% - 18px);object-fit:contain";
        // 画像には題名とクレジットが入っているので、重ねて出さない
        img.onload = () => {
          label.textContent = "";
          root.getElementById("credit")!.textContent = NOTE[locale];
        };
        img.onerror = () => img.remove();
        img.src = picture(id, locale, "all");
        root.getElementById("view")!.replaceChildren(img);
        return;
      }
      const viewer = this.viewer;
      this.keep();
      label.textContent = locale === "ja" ? "読み込み中…" : "Loading…";
      const data = await atlas();
      if (stale()) return;
      viewer.setLocale(locale);
      viewer.setAnnotations(!this.hasAttribute("plain"));
      label.className = "";
      // この症例に出る部位の骨だけを読む (全部で 3.3 MB、手の症例なら 0.5 MB)。すべてを読んだときと絵は変わらない
      await viewer.load(data, { groups: s.groups });
      if (stale()) return;

      const stages = scenarioStages(displayScenario(s));
      const text = scenarioText(s, locale);
      const shown = data.manifest.bones.filter((b) => s.groups.includes(b.group) && !s.hidden?.includes(b.id)).map((b) => b.id);
      for (const b of data.manifest.bones) viewer.setBoneVisible(b.id, shown.includes(b.id));
      viewer.applyScene(stages[0]);
      viewer.setSection(s.section ?? null);
      const view = this.getAttribute("view") as ScenarioView | null;
      viewer.setClearSight(clearsSight(s));
      viewer.setView(view && VIEWS.includes(view) ? view : s.view);
      viewer.frameScenes(stages, s.focus ?? shown.filter((b) => !b.startsWith("femur")), frameMargin(s));

      const moves = stages.length - 1;
      const name = (i: number) => (text.steps ? `${i + 1}/${moves} ${text.steps[i]}` : `${text.beforeLabel} → ${text.afterLabel}`);
      const say = (t: string) => (label.textContent = `${text.name}: ${t}`);
      const phase = this.getAttribute("phase");
      const still = phase === null && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (phase !== null || still) {
        const at = phase === "before" ? 0 : phase === "after" || still ? 1 : Math.min(1, Math.max(0, Number(phase) / 100 || 0));
        const { index, t } = stageAt(stages.length, at);
        viewer.seekScene(stages[index], stages[index + 1], t);
        say(at === 0 ? text.beforeLabel : at === 1 ? text.afterLabel : name(index));
        return;
      }
      viewer.applyScene(stages[0]);
      say(text.beforeLabel);
      const play = async () => {
        const turn = ++this.playing;
        const over = () => stale() || turn !== this.playing;
        do {
          viewer.applyScene(stages[0]);
          say(text.beforeLabel);
          await wait(900);
          for (let i = 0; i < moves; i++) {
            if (over()) return;
            say(name(i));
            await viewer.animateScene(stages[i], stages[i + 1], text.steps ? 2400 : 3000);
            await wait(i < moves - 1 ? 700 : 0);
          }
          if (over()) return;
          say(text.afterLabel);
          await wait(2600);
        } while (!over() && this.hasAttribute("loop"));
      };
      this.replay = () => {
        this.keep();
        play().catch((e) => this.fail(e));
      };
      if (this.seen) this.replay();
    }
  }
  customElements.define("bone-atlas", BoneAtlasElement);
}
