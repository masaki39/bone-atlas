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
  const blob = await new Promise<Blob | null>((resolve) => picture.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG");
  download(blob, `${name}.png`);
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
