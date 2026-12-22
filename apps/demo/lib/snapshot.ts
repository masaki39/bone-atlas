import type { AtlasViewer } from "bone-atlas/three";

const CREDIT = "3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International";
const NOTE = "Models modified for teaching (schematic). Not for diagnosis or surgical planning.";
const FONT = 'system-ui, "Hiragino Sans", sans-serif';

/**
 * ステージを画面の scale 倍の PNG にする。ラベル (HTML) も描き写し、下に帯を足して必須のクレジットを入れる。
 * caption は左上の見出し (いま見せている状態)。
 */
export async function stagePng(viewer: AtlasViewer, caption: string, scale = 2): Promise<Blob> {
  const { renderer, labelRenderer, scene, camera } = viewer;
  const layer = labelRenderer.domElement;
  const width = layer.clientWidth;
  const height = layer.clientHeight;

  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d");
  if (!g) throw new Error("no 2D canvas");
  const pad = 10;
  const size = 11;
  g.font = `${size}px ${FONT}`;
  const lines = [CREDIT, NOTE].flatMap((s) => wrap(g, s, width - pad * 2));
  const lineHeight = size * 1.45;
  const strip = Math.ceil(lines.length * lineHeight + pad * 1.4);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round((height + strip) * scale);
  g.scale(scale, scale);

  // ラベルはビューアが重ならないように置いたものをそのまま写す (labelRenderer を呼ぶと位置が戻る)
  // 高い解像度で 1 枚だけ描き、同じ処理の中で写し取ってから元に戻す
  const ratio = renderer.getPixelRatio();
  try {
    renderer.setPixelRatio(scale);
    renderer.render(scene, camera);
    g.drawImage(renderer.domElement, 0, 0, width, height);
  } finally {
    renderer.setPixelRatio(ratio);
    renderer.render(scene, camera);
  }

  g.save();
  g.beginPath();
  g.rect(0, 0, width, height);
  g.clip();
  drawLabels(g, layer);
  if (caption) {
    g.font = `600 14px ${FONT}`;
    g.globalAlpha = 1;
    const rows = wrap(g, caption, width - 44);
    const w = Math.max(...rows.map((s) => g.measureText(s).width));
    box(g, 12, 12, w + 20, rows.length * 20 + 8, 6, "rgba(0,0,0,0.6)");
    g.fillStyle = "#fff";
    rows.forEach((s, i) => g.fillText(s, 22, 26.5 + i * 20));
  }
  g.restore();

  g.fillStyle = "#0f1216";
  g.fillRect(0, height, width, strip);
  g.fillStyle = "#c4cad1";
  g.font = `${size}px ${FONT}`;
  g.textBaseline = "middle";
  lines.forEach((s, i) => g.fillText(s, pad, height + pad * 0.7 + lineHeight * (i + 0.5)));

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encoding failed"))), "image/png"));
}

/** 表示中のラベルを、画面と同じ位置・色で描く。 */
function drawLabels(g: CanvasRenderingContext2D, layer: HTMLElement): void {
  const origin = layer.getBoundingClientRect();
  const items = [...layer.querySelectorAll<HTMLElement>(".bone-atlas-label")]
    .map((el) => ({ el, css: getComputedStyle(el), r: el.getBoundingClientRect() }))
    .filter(({ el, css, r }) => el.textContent && r.width > 0 && css.visibility !== "hidden")
    .sort((a, b) => (Number(a.css.zIndex) || 0) - (Number(b.css.zIndex) || 0));
  g.textBaseline = "middle";
  for (const { el, css, r } of items) {
    const x = r.left - origin.left;
    const y = r.top - origin.top;
    g.globalAlpha = Number(css.opacity);
    box(g, x, y, r.width, r.height, parseFloat(css.borderTopLeftRadius) || 0, css.backgroundColor);
    g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    g.fillStyle = css.color;
    g.fillText(el.textContent!, x + parseFloat(css.paddingLeft), y + r.height / 2 + 0.5);
  }
}

function box(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string): void {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function wrap(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > width) {
      out.push(line);
      line = word;
    } else line = next;
  }
  return [...out, line];
}

export function download(blob: Blob, name: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
