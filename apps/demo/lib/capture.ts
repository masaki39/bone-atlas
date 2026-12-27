import type { AtlasViewer } from "bone-atlas/three";

/** 画像・動画に焼き込む文字。クレジットは CC BY の条件なので必ず入れる */
export interface Caption {
  title: string;
  phase: string;
  credit: string;
}

/** 画像の大きさ。null は画面のまま、数は 16:9 のスライドに合わせた横の画素数 */
export type ImageWidth = null | 1920 | 3840;
/** 16:9 の画像を組むときの大きさ (CSS の px)。文字の大きさはこれに対して決まる */
const SLIDE: [number, number] = [960, 540];

/** 動画の 1 コマの画素数の上限 (H.264 で広く再生できる大きさ) */
const MAX_VIDEO_PIXELS = 1920 * 1080;
const FPS = 30;
const FONT = "system-ui, sans-serif";

/** スライドに貼れる MP4 (H.264) を先に試す。作れないブラウザ (Firefox など) では WebM */
const VIDEO_TYPES = ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1.4D0028", "video/mp4;codecs=avc1.42E028", "video/webm;codecs=vp9", "video/webm", "video/mp4"];

/** 保存できる動画の形式。録画できないブラウザでは null */
export function videoType(): string | null {
  if (typeof MediaRecorder === "undefined" || typeof HTMLCanvasElement.prototype.captureStream !== "function") return null;
  return VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

export const videoExtension = (type: string) => (type.startsWith("video/mp4") ? "mp4" : "webm");

/** 動画のコマの大きさ。比を保って上限に収め、H.264 のために偶数にする */
export function videoSize(width: number, height: number): [number, number] {
  const k = Math.min(1, Math.sqrt(MAX_VIDEO_PIXELS / (width * height)));
  return [width, height].map((v) => Math.max(2, Math.floor((v * k) / 2) * 2)) as [number, number];
}

/** 左上に症例の名前と段階、左下にクレジット。白い骨に重なっても読めるように下地を敷く。scale は画面の 1 px が何画素か */
function drawCaption(g: CanvasRenderingContext2D, c: Caption, scale: number) {
  const [w, h] = [g.canvas.width / scale, g.canvas.height / scale];
  const block = (lines: { text: string; size: number; weight: number; color: string; least: number }[], bottom: boolean) => {
    const room = w - 20;
    const rows = lines.map((l) => {
      g.font = `${l.weight} ${l.size}px ${FONT}`;
      // 幅に入らなければ字を小さくする
      const size = Math.max(l.least, Math.min(l.size, (l.size * room) / g.measureText(l.text).width));
      const font = `${l.weight} ${size}px ${FONT}`;
      g.font = font;
      return { ...l, font, height: size * 1.35, width: Math.min(room, g.measureText(l.text).width) };
    });
    const height = rows.reduce((sum, r) => sum + r.height, 0) + 8;
    let y = bottom ? h - height : 0;
    g.fillStyle = "rgba(0,0,0,.65)";
    g.fillRect(0, y, Math.max(...rows.map((r) => r.width)) + 20, height);
    y += 4;
    for (const r of rows) {
      g.font = r.font;
      g.fillStyle = r.color;
      g.fillText(r.text, 10, y + r.height / 2, room);
      y += r.height;
    }
  };
  g.save();
  g.scale(scale, scale);
  g.textBaseline = "middle";
  if (c.title) block([
    { text: c.title, size: 16, weight: 700, color: "#fff", least: 10 },
    { text: c.phase, size: 14, weight: 500, color: "#d5dae0", least: 9 },
  ], false);
  block([{ text: c.credit, size: 11, weight: 400, color: "#d5dae0", least: 6 }], true);
  g.restore();
}

/** 段階を並べた画像の余白 (SLIDE の px): 上の題名、下のクレジット、枠どうしの間 */
const SHEET = { top: 34, bottom: 20, gap: 4 };
/** 枠の中の絵は、骨の名前などの字が大きくなりすぎないように、少し広い画面で描いて縮める */
const SHEET_ZOOM = 1.5;

/** n 枚を並べる列と行。どの枠もなるべく大きな正方形が入るように選ぶ */
export function sheetGrid(n: number, width: number, height: number): [columns: number, rows: number] {
  let best: [number, number] = [n, 1];
  let side = 0;
  for (let columns = 1; columns <= n; columns++) {
    const rows = Math.ceil(n / columns);
    const fit = Math.min(width / columns, height / rows);
    if (fit > side + 1e-6) [best, side] = [[columns, rows], fit];
  }
  return best;
}

interface SheetPanel {
  label: string;
  show: () => void;
}
interface SheetOptions {
  width?: ImageWidth;
  transparent?: boolean;
  /** 視点を合わせたまま動かしていない (枠いっぱいに大きく描ける) */
  fitted?: boolean;
}

/** 幅に入るように行を分ける。英語は語の切れ目、日本語は字の切れ目で、行の頭に句読点や閉じ括弧を置かない */
export function wrapText(text: string, room: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const part of text.match(/[(「『]?[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]|[^\s\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+|\s+/g) ?? []) {
    if (line && !/^[\s、。)）」』ーぁぃぅぇぉっゃゅょァィゥェォッャュョ,.:;]/.test(part) && measure(line + part) > room) {
      lines.push(line.trimEnd());
      line = "";
    }
    if (line || part.trim()) line += part;
  }
  return line.trim() ? [...lines, line.trimEnd()] : lines;
}

/** すべての段階 (分類の型、手術の手順) を 16:9 の 1 枚に並べた PNG を保存する */
export async function saveSheet(viewer: AtlasViewer, caption: Omit<Caption, "phase">, panels: SheetPanel[], name: string, options?: SheetOptions): Promise<void> {
  await savePng(await drawSheet(viewer, caption, panels, options), name);
}

/** 並べた 1 枚を描く。show でその段階を画面に出す。背景を抜くときは題名を入れない。tools/media.mjs もこれを使う (/media/<症例>/all.png) */
export async function drawSheet(viewer: AtlasViewer, caption: Omit<Caption, "phase">, panels: SheetPanel[], { width, transparent = false, fitted = false }: SheetOptions = {}): Promise<HTMLCanvasElement> {
  const scale = (width ?? 1920) / SLIDE[0];
  const sheet = Object.assign(document.createElement("canvas"), { width: SLIDE[0] * scale, height: SLIDE[1] * scale });
  const g = sheet.getContext("2d")!;
  g.scale(scale, scale);
  g.textBaseline = "middle";
  const top = transparent ? 0 : SHEET.top;
  const [columns, rows] = sheetGrid(panels.length, SLIDE[0], SLIDE[1] - top - SHEET.bottom);
  const [w, h] = [(SLIDE[0] - SHEET.gap * (columns - 1)) / columns, (SLIDE[1] - top - SHEET.bottom - SHEET.gap * (rows - 1)) / rows];
  /** 幅に入るまで字を小さくして書く */
  const write = (text: string, x: number, y: number, room: number, size: number, weight: number, color: string) => {
    g.font = `${weight} ${size}px ${FONT}`;
    const fit = Math.max(size * 0.6, Math.min(size, (size * room) / g.measureText(text).width));
    g.font = `${weight} ${fit}px ${FONT}`;
    const used = Math.min(room, g.measureText(text).width);
    if (transparent || y > top) {
      g.fillStyle = "rgba(0,0,0,.65)";
      g.fillRect(x - 6, y - size * 0.75, used + 12, size * 1.5);
    }
    g.fillStyle = color;
    g.fillText(text, x, y, room);
  };
  /** 段階の名前の行。1 行で小さくなりすぎるときは、字を小さくせずに行を分ける */
  const labelLines = (text: string, room: number): { size: number; lines: string[]; width: number } => {
    const [size, small] = [12, 10];
    g.font = `600 ${size}px ${FONT}`;
    const used = g.measureText(text).width;
    if ((size * room) / used >= small) return { size, lines: [text], width: Math.min(room, used) };
    g.font = `600 ${small}px ${FONT}`;
    const lines = wrapText(text, room, (s) => g.measureText(s).width);
    return { size: small, lines, width: Math.max(...lines.map((s) => g.measureText(s).width)) };
  };
  if (!transparent) {
    g.fillStyle = "#000";
    g.fillRect(0, 0, ...SLIDE);
    write(caption.title, 10, top / 2, SLIDE[0] - 20, 18, 700, "#fff");
  }
  // 大動脈などのモデルは、はじめて使うときに読み込まれる
  for (const p of panels) p.show();
  for (let i = 0; i < 100 && viewer.loading; i++) await new Promise((resolve) => setTimeout(resolve, 100));
  viewer.setPixelRatio(scale / SHEET_ZOOM);
  try {
    panels.forEach((p, i) => {
      p.show();
      const { size, lines, width: used } = labelLines(p.label, w - 14);
      // 計測値などのラベルが段階の名前に隠れないように、その範囲を空けておく
      const keepOut = [{ left: 0, top: 0, w: (used + 15) * SHEET_ZOOM, h: (11 + size * 0.75 + (lines.length - 1) * size * 1.35) * SHEET_ZOOM }];
      const picture = viewer.capture(undefined, { size: [Math.round(w * SHEET_ZOOM), Math.round(h * SHEET_ZOOM)], transparent, square: fitted, keepOut });
      // 最後の行が余るときは中央に寄せる
      const row = Math.floor(i / columns);
      const spare = row === rows - 1 ? (columns * rows - panels.length) * (w + SHEET.gap) * 0.5 : 0;
      const [x, y] = [spare + (i % columns) * (w + SHEET.gap), top + row * (h + SHEET.gap)];
      g.drawImage(picture, x, y, w, h);
      lines.forEach((line, k) => write(line, x + 7, y + (lines.length > 1 ? 10 : 11) + k * size * 1.35, w - 14, size, 600, "#fff"));
    });
  } finally {
    viewer.setPixelRatio(null);
  }
  write(caption.credit, 8, SLIDE[1] - SHEET.bottom / 2, SLIDE[0] - 16, 10, 400, "#d5dae0");
  return sheet;
}

async function savePng(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG");
  download(blob, `${name}.png`);
}

function compose(viewer: AtlasViewer, caption: Caption, canvas?: HTMLCanvasElement): HTMLCanvasElement {
  const out = viewer.capture(canvas);
  drawCaption(out.getContext("2d")!, caption, out.width / viewer.renderer.domElement.clientWidth);
  return out;
}

/** 今の画面を PNG にする。画面の倍率によらず細かく描く。背景を抜くときは、症例の名前と段階は入れない (クレジットは入れる) */
export async function saveImage(viewer: AtlasViewer, caption: Caption, name: string, { width = null, transparent = false }: { width?: ImageWidth; transparent?: boolean } = {}): Promise<void> {
  let picture: HTMLCanvasElement;
  const size = width ? SLIDE : undefined;
  viewer.setPixelRatio(width ? width / SLIDE[0] : Math.max(2, Math.min(3, window.devicePixelRatio)));
  try {
    picture = viewer.capture(undefined, { size, transparent });
    drawCaption(picture.getContext("2d")!, transparent ? { ...caption, title: "" } : caption, picture.width / (size?.[0] ?? viewer.renderer.domElement.clientWidth));
  } finally {
    viewer.setPixelRatio(null);
  }
  await savePng(picture, name);
}

/** 今の画面に見えている立体を glb で保存する (PowerPoint の「3D モデル」用) */
export function saveModel(viewer: AtlasViewer, title: string, name: string): void {
  download(new Blob([viewer.exportGlb(title)], { type: "model/gltf-binary" }), `${name}.glb`);
}

/**
 * 再生している画面を録画する。play は再生を始め、最後まで進んだら true、途中で止まったら false を返す。
 * 途中で止まったときは保存せずに false を返す。
 */
export async function recordVideo(viewer: AtlasViewer, type: string, caption: () => Caption, play: () => Promise<boolean>, name: string): Promise<boolean> {
  viewer.setPixelRatio(2);
  let frame = 0;
  let stream: MediaStream | undefined;
  try {
    const source = viewer.renderer.domElement;
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = videoSize(source.width, source.height);
    compose(viewer, caption(), canvas);
    stream = canvas.captureStream(FPS);
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const stopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error("MediaRecorder"));
    });
    stopped.catch(() => {});
    const draw = () => {
      compose(viewer, caption(), canvas);
      frame = requestAnimationFrame(draw);
    };
    recorder.start();
    draw();
    const finished = await Promise.race([play(), stopped.then(() => false)]);
    if (recorder.state !== "inactive") recorder.stop();
    await stopped;
    if (!finished) return false;
    download(new Blob(chunks, { type: type.split(";")[0] }), `${name}.${videoExtension(type)}`);
    return true;
  } finally {
    cancelAnimationFrame(frame);
    for (const t of stream?.getTracks() ?? []) t.stop();
    viewer.setPixelRatio(null);
  }
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
