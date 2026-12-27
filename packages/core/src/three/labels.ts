/*
 * 画面上のラベルの置き場所。ステージの端で切れず、互いに重ならないようにずらす。
 * three.js や DOM に依存しない純関数にして、テストできるようにする。
 */

export interface LabelBox {
  /** ラベルを付ける点の画面座標 (px) */
  x: number;
  y: number;
  /** ラベルの大きさ (px) */
  w: number;
  h: number;
  /** 点がラベルのどこに来るか (0 = 左上, 1 = 右下)。CSS2DObject.center と同じ */
  cx: number;
  cy: number;
  /** 点が画面の外に出ても端に残す (進入路の名前など)。false なら点と一緒に画面の外へ出ていく */
  pin?: boolean;
  /** 点が画面の外に出ても、ラベル 1 枚分までは端に残す (計測の値。点が枠のすぐ外にあるだけで数値が切れるのを防ぐ) */
  linger?: boolean;
  /** ほかのラベルと重なったら上下にずらす。false なら動かさない (ランドマーク名) */
  avoid?: boolean;
}

/** ステージの端との間 (px) */
const EDGE = 4;
/** ラベルどうしの間 (px) */
const GAP = 2;

/** start から size の幅を [0, total] に収める。点 p が外に出た分はそのままずらして、急に消えないようにする。 */
function clampSpan(start: number, size: number, total: number, p: number, l: LabelBox): number {
  const max = Math.max(EDGE, total - size - EDGE);
  const s = Math.min(Math.max(start, EDGE), max);
  if (l.pin) return s;
  const slack = l.linger ? size : 0;
  return s + Math.min(0, p + slack) + Math.max(0, p - total - slack);
}

/** 各ラベルの左上の座標 (px)。先にあるものほど元の位置に残る。taken: 図にあとから書く文字など、ラベルを置かない範囲 */
export function layoutLabels(labels: LabelBox[], width: number, height: number, taken: { left: number; top: number; w: number; h: number }[] = []): { left: number; top: number }[] {
  const placed = [...taken];
  return labels.map((l) => {
    const left = clampSpan(l.x - l.cx * l.w, l.w, width, l.x, l);
    const top0 = clampSpan(l.y - l.cy * l.h, l.h, height, l.y, l);
    if (!l.avoid) return { left, top: top0 };
    const column = placed.filter((p) => left < p.left + p.w + GAP && p.left < left + l.w + GAP);
    const free = (top: number) => column.every((p) => top >= p.top + p.h + GAP || p.top >= top + l.h + GAP);
    let top = top0;
    if (!free(top0)) {
      const inStage = (t: number) => t >= EDGE && t + l.h <= height - EDGE;
      // 重なる相手のすぐ上かすぐ下のうち、いちばん近い空き
      const best = column
        .flatMap((p) => [p.top - l.h - GAP, p.top + p.h + GAP])
        .filter((t) => inStage(t) && free(t))
        .sort((a, b) => Math.abs(a - top0) - Math.abs(b - top0))[0];
      if (best !== undefined) top = best;
    }
    placed.push({ left, top, w: l.w, h: l.h });
    return { left, top };
  });
}
