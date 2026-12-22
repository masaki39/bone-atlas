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
function closedCurve(c: P2[]): P2[] {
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
const strip = (inner: P2[], outer: P2[], from: number, to: number): P2[] => {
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
    muscles,
    fascia,
    skin,
    nerves: { deepPeroneal: onMembrane(0.62, 4), superficialPeroneal: mix(b.fibulaFront, W.front, 0.55).map((x, i) => x + [1.5 * w, -4 * w][i]) as P2, tibial: add(behind, 1, 5.5 * w + 1) },
    arteries: { anteriorTibial: onMembrane(0.32, 3), posteriorTibial: add(behind, -4, 5.5 * w + 1), peroneal: mix(b.fibulaInner, septum[2], 0.6) },
  };
}
