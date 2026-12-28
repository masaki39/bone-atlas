/**
 * 下腿の 4 つの筋区画の断面 (純関数)。骨の角 (pipeline/compartments.py) のあいだを、筋膜の輪郭でつなぐ。
 * 座標は [外側, 前] (mm)。左右同じ数で書ける。筋の厚み・皮膚までの距離・神経と血管の位置は推定。
 */

export type P2 = [number, number];
export type CompartmentName = "anterior" | "lateral" | "deepPosterior" | "superficialPosterior";
export const COMPARTMENTS: CompartmentName[] = ["anterior", "lateral", "deepPosterior", "superficialPosterior"];

/** ある高さの骨の角 */
export interface LegCorners {
  crest: P2;
  medial: P2;
  lateral: P2;
  fibulaFront: P2;
  fibulaInner: P2;
  fibulaBack: P2;
}

export interface LegSection {
  /** 下腿の筋膜の外の輪郭 */
  outline: P2[];
  muscles: Record<CompartmentName, P2[]>;
  /** 筋膜。released なら切り開いた所のある帯 */
  fascia: Record<CompartmentName, P2[]>;
  /** 皮膚と皮下。released なら前外側と後内側の 2 か所が開き、2 本の帯になる */
  skin: P2[][];
  nerves: { deepPeroneal: P2; superficialPeroneal: P2; tibial: P2 };
  arteries: { anteriorTibial: P2; posteriorTibial: P2; peroneal: P2 };
}

const add = (a: P2, x: number, z: number): P2 => [a[0] + x, a[1] + z];
const mix = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** 進む向きの右手 (輪郭は反時計回りに進むので、外) */
const out = (a: P2, b: P2): P2 => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d];
};
const SEG = 10;

/** 閉じた曲線 (Catmull–Rom)。制御点ごとに SEG 点 */
export function closedCurve(c: P2[]): P2[] {
  const n = c.length;
  return c.flatMap((_, i) => {
    const [a, b, d, e] = [c[(i + n - 1) % n], c[i], c[(i + 1) % n], c[(i + 2) % n]];
    return Array.from({ length: SEG }, (_, j): P2 => {
      const t = j / SEG;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3);
      return [f(0), f(1)];
    });
  });
}

/** 閉じた多角形を外へ d mm 広げる */
export function outset(p: P2[], d: number | ((i: number) => number)): P2[] {
  const n = p.length;
  return p.map((q, i) => {
    const o = out(p[(i + n - 1) % n], p[(i + 1) % n]);
    const w = typeof d === "number" ? d : d(i);
    return [q[0] + o[0] * w, q[1] + o[1] * w];
  });
}

/** 閉じた多角形の縁の、from から to まで (添字) を残した帯 */
export const strip = (inner: P2[], outer: P2[], from: number, to: number): P2[] => {
  const ids = Array.from({ length: to - from + 1 }, (_, i) => (from + i) % inner.length);
  const [first, last] = [ids[0], ids[ids.length - 1]];
  // 角の点を重ね、端の面の陰影が外の面に回り込まないようにする
  return [...ids.map((i) => outer[i]), outer[last], inner[last], ...ids.reverse().map((i) => inner[i]), inner[first], outer[first]];
};

const bump = (x: number, half: number): number => (Math.abs(x) < half ? Math.cos((x / half) * (Math.PI / 2)) ** 2 : 0);

/**
 * h: 高さ (0 = 上端, 1 = 下端)。swell: むくんで外へふくらむ量 (mm)。released: 筋膜と皮膚を切り開く。
 */
export function legSection(b: LegCorners, h: number, opts: { swell?: number; released?: boolean } = {}): LegSection {
  const { swell = 0, released = false } = opts;
  const w = 1 - 0.65 * h; // 下へ行くほど筋が腱になり薄くなる
  const calf = 6 + 34 * Math.exp(-(((h - 0.12) / 0.38) ** 2)); // ふくらはぎの厚み
  const back = Math.min(b.medial[1], b.fibulaBack[1]);
  // 筋間中隔が下腿の筋膜に付く所
  const front = add(b.fibulaFront, 9 * w, 6 * w);
  const rear = add(b.fibulaBack, 7 * w, -7 * w);
  const seam = add(b.medial, -1, -11 * w - 1);
  const mid = (b.medial[0] + b.fibulaBack[0]) / 2;
  const o1 = out(front, b.crest).map((x) => x * (3 + 6 * w)) as P2;
  const shin = out(b.crest, b.medial);
  const convex = 0.24 * Math.hypot(b.crest[0] - b.medial[0], b.crest[1] - b.medial[1]);
  // 反時計回り (外側 → 前 → 内側 → 後)
  const outline = closedCurve([
    front,
    add(mix(front, b.crest, 0.5), o1[0], o1[1]),
    b.crest,
    add(mix(b.crest, b.medial, 0.5), shin[0] * convex, shin[1] * convex), // 脛骨の内側面はふくらんでいて、すぐ上が皮膚
    b.medial,
    seam,
    [b.medial[0] + 1, (seam[1] + back - calf) / 2 - 8 * w],
    [mid, back - calf],
    [(mid + rear[0]) / 2 + 12 * w, (rear[1] + back - calf) / 2 - 7 * w],
    rear,
    add(mix(front, rear, 0.5), 5 * w, 0),
  ]);
  const at = (i: number) => i * SEG;
  // 皮下にある脛骨の内側面は動かさず、筋のある所だけふくらむ
  const free = (i: number): number => {
    if (i >= at(2) && i <= at(4)) return 0;
    const d = Math.min(Math.abs(i - at(2)), Math.abs(i - at(4)));
    return Math.min(1, d / SEG);
  };
  const wall = outset(outline, (i) => swell * free(i));
  const arc = (from: number, to: number): P2[] => Array.from({ length: to - from + 1 }, (_, i) => wall[(from + i) % wall.length]);
  const line = (a: P2, c: P2, bow = 0): P2[] => {
    const n = out(a, c);
    return Array.from({ length: 7 }, (_, i) => {
      const t = (i + 1) / 8;
      return add(mix(a, c, t), n[0] * bow * Math.sin(Math.PI * t), n[1] * bow * Math.sin(Math.PI * t));
    });
  };
  const W = { front: wall[0], rear: wall[at(9)], seam: wall[at(5)] };
  const septum = line(b.fibulaBack, W.seam, -7 * w); // 下腿の横中隔 (深部と浅部の境)。後ろへたわむ
  const septumBack = [...septum].reverse();
  const shapes: Record<CompartmentName, P2[]> = {
    anterior: [...arc(0, at(2)), ...line(b.crest, b.lateral, -1), b.lateral, ...line(b.lateral, b.fibulaInner), b.fibulaInner, b.fibulaFront, ...line(b.fibulaFront, W.front)],
    lateral: [...arc(at(9), at(11)), ...line(W.front, b.fibulaFront), b.fibulaFront, ...line(b.fibulaFront, b.fibulaBack), b.fibulaBack, ...line(b.fibulaBack, W.rear)],
    deepPosterior: [...arc(at(4), at(5)), ...septumBack, b.fibulaBack, b.fibulaInner, ...line(b.fibulaInner, b.lateral), b.lateral, ...line(b.lateral, b.medial)],
    superficialPosterior: [...arc(at(5), at(9)), ...line(W.rear, b.fibulaBack), b.fibulaBack, ...septum],
  };
  // 切り開く所 (外の弧の中の添字) と、開く幅の半分
  const cuts: Record<CompartmentName, [number, number]> = { anterior: [7, 4], lateral: [9, 4], deepPosterior: [5, 4], superficialPosterior: [6, 4] };
  const muscles = {} as LegSection["muscles"];
  const fascia = {} as LegSection["fascia"];
  for (const name of COMPARTMENTS) {
    const p = shapes[name];
    const [c, half] = cuts[name];
    const n = p.length;
    muscles[name] = released ? outset(p, (i) => -0.3 + 5 * w * bump(i - c, half)) : outset(p, -0.3);
    fascia[name] = released ? strip(outset(p, -0.1), outset(p, 0.9), c + half, n + c - half) : outset(p, 0.6);
  }
  const inner = outset(wall, 1.1);
  const outer = outset(wall, 4.2);
  const n = wall.length;
  const skin = released
    ? [strip(inner, outer, at(1) + 2, at(4) - 1), strip(inner, outer, at(6) + 2, at(9) + 4)]
    : [strip(inner, outer, 0, at(5)), strip(inner, outer, at(5), n)];
  // 骨間膜のすぐ前
  const n1 = out(b.fibulaInner, b.lateral);
  const onMembrane = (t: number, d: number): P2 => add(mix(b.lateral, b.fibulaInner, t), n1[0] * d, n1[1] * d);
  const behind = septum[4];
  return {
    outline: wall,
    muscles,
    fascia,
    skin,
    nerves: { deepPeroneal: onMembrane(0.62, 4), superficialPeroneal: mix(b.fibulaFront, W.front, 0.55).map((x, i) => x + [1.5 * w, -4 * w][i]) as P2, tibial: add(behind, 1, 5.5 * w + 1) },
    arteries: { anteriorTibial: onMembrane(0.32, 3), posteriorTibial: add(behind, -4, 5.5 * w + 1), peroneal: mix(b.fibulaInner, septum[2], 0.6) },
  };
}

// ------------------------------------------------------------ 開放骨折の傷 (Gustilo–Anderson 分類)

export type GustiloType = "I" | "II" | "IIIA" | "IIIB" | "IIIC";
/**
 * 型ごとの傷。length・width: 皮膚の傷の長さと開き (mm)、covered: 骨が骨膜と軟部組織に覆われている、
 * muscle: 傷んだ筋の範囲 (mm。傷の中心から上下に)、artery: 前脛骨動脈が切れて途切れた長さ (mm)。
 * I 型は 1 cm 未満、II 型は 1 cm 超という定義のほかは推定
 */
export const GUSTILO_WOUNDS: Record<GustiloType, { length: number; width: number; covered: boolean; muscle: number; artery: number }> = {
  I: { length: 8, width: 5, covered: true, muscle: 0, artery: 0 },
  II: { length: 45, width: 14, covered: true, muscle: 0, artery: 0 },
  IIIA: { length: 105, width: 26, covered: true, muscle: 45, artery: 0 },
  IIIB: { length: 120, width: 48, covered: false, muscle: 60, artery: 0 },
  IIIC: { length: 120, width: 48, covered: false, muscle: 60, artery: 18 },
};

export type P3 = [number, number, number];
/** 下腿の輪郭 (脛骨の内側面の、前縁寄りから左右へ測った弧の長さ → 位置)。d: 外へ離す距離 (mm) */
function around(outline: P2[], d: number): { at: (s: number) => P2; half: number } {
  const p = outset(outline, d);
  const n = p.length;
  const start = 2.4 * SEG;
  const ring = Array.from({ length: n + 1 }, (_, i) => p[(start + i) % n]);
  const len = [0];
  for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]));
  const total = len[n];
  return {
    half: total / 2,
    at: (s) => {
      const x = ((s % total) + total) % total;
      const i = Math.min(n - 1, Math.max(0, len.findIndex((v) => v > x) - 1));
      return mix(ring[i], ring[i + 1], (x - len[i]) / (len[i + 1] - len[i] || 1));
    },
  };
}

const WOUND_STEPS = 96;
/** 傷の縁の形 (角度 → 弧の長さ, 高さ)。すこし不ぞろいにする */
const edge = (length: number, width: number, q: number): P2 => {
  const r = 1 + 0.07 * Math.sin(3 * q + 1) + 0.05 * Math.sin(7 * q);
  return [(width / 2) * Math.cos(q) * r, (length / 2) * Math.sin(q) * r];
};

/**
 * 傷の開いた皮膚の筒と、傷の底を覆う骨膜と軟部組織。sections: 上から下への高さと下腿の輪郭 (legSection の outline)、center: 傷の中心の高さ。
 * skin: 傷の縁から筒の端へ広がる輪の並び (外の面、内の面)、film: 傷の中を縁から中心へ埋める輪の並び、rim: 傷の縁
 */
export function openWoundSurfaces(sections: { y: number; outline: P2[] }[], center: number, type: GustiloType): { outer: P3[][]; inner: P3[][]; film: P3[][]; rim: P3[] } {
  const { length, width } = GUSTILO_WOUNDS[type];
  const layer = (d: number) => {
    const rings = sections.map((x) => ({ y: x.y, ...around(x.outline, d) }));
    // f: 弧の半周に対する割合ではなく mm。端 (edge = 1) では半周にそろえて筒を閉じる
    return (s: number, y: number, wrap: number): P3 => {
      const k = Math.min(rings.length - 2, Math.max(0, rings.filter((r) => r.y >= y).length - 1));
      const [a, b] = [rings[k], rings[k + 1]];
      const t = (a.y - y) / (a.y - b.y);
      const at = (r: (typeof rings)[number]) => r.at(s * (1 - wrap) + s * wrap * (r.half / HALF));
      const p = mix(at(a), at(b), t);
      return [p[0], y, p[1]];
    };
  };
  const [top, bottom] = [sections[0].y, sections[sections.length - 1].y];
  const HALF = 150;
  /** 傷の縁 (t = 0) から筒の端 (t = 1) へ */
  const spread = (t: number, q: number): [number, number, number] => {
    const [s0, h0] = edge(length, width, q);
    const [c, z] = [Math.cos(q), Math.sin(q)];
    const m = Math.max(Math.abs(c), Math.abs(z));
    const [s1, y1] = [(c / m) * HALF, z > 0 ? center + (z / m) * (top - center) : center + (z / m) * (center - bottom)];
    return [s0 + (s1 - s0) * t, center + h0 + (y1 - center - h0) * t, t];
  };
  const angles = Array.from({ length: WOUND_STEPS }, (_, i) => ((i + 0.5) / WOUND_STEPS) * Math.PI * 2);
  const sheet = (d: number) => {
    const f = layer(d);
    return Array.from({ length: 41 }, (_, i) => angles.map((q) => f(...spread((i / 40) ** 1.3, q))));
  };
  const film = layer(0.9);
  return {
    outer: sheet(4.2),
    inner: sheet(1.1),
    film: Array.from({ length: 9 }, (_, i) => angles.map((q) => {
      const [s, h] = edge(length, width, q);
      const k = 1.02 * (1 - i / 8);
      return film(s * k, center + h * k, 0);
    })),
    rim: sheet(2.7)[0],
  };
}
