import * as THREE from "three";
import { dirFromLocal, type Axes } from "../anatomy";
import type { CutPlane, CutTree, PieceLabel } from "../deform";
import type { Vec3 } from "../types";

/*
 * 閉じたメッシュを平面で切り、切り口にふたをする。
 * 三角形ごとに残す / 除くを選ぶと断面がギザギザになり中が空洞に見えるので、三角形の途中で切る。
 */

/** 頂点を共有しない三角形の列 (1 三角形 = 9 個の数)。cap は切り口の三角形か。 */
interface Soup {
  pos: number[];
  nor: number[];
  cap: boolean[];
}

interface Plane {
  n: Vec3;
  d: number;
}

const empty = (): Soup => ({ pos: [], nor: [], cap: [] });

/** 平面上の点と、平面までの符号つき距離。平面にちょうど乗る点は表側に寄せる。 */
const EPS = 1e-5;
const side = (p: Plane, x: number, y: number, z: number) => {
  const s = p.n[0] * x + p.n[1] * y + p.n[2] * z - p.d;
  return Math.abs(s) < EPS ? EPS : s;
};

/** 向きのそろった線分 (6 個ずつ) をつないで輪にする。閉じない列は両端を直線で結ぶ。 */
function chain(segs: number[]): Vec3[][] {
  const TOL = 1e-3;
  const n = segs.length / 6;
  const cell = (v: number) => Math.round(v / TOL);
  // 升目の番号を 1 つの整数に混ぜる (再生中は毎回呼ばれるので、文字列を作らない)
  const hash = (i: number, j: number, k: number) => Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791);
  const starts = new Map<number, number[]>();
  const ends = new Set<number>();
  const around: number[] = new Array(27);
  const near = (x: number, y: number, z: number): number[] => {
    const [a, b, c] = [cell(x), cell(y), cell(z)];
    let q = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) around[q++] = hash(a + i, b + j, c + k);
    return around;
  };
  const skip = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const [x, y, z, X, Y, Z] = segs.slice(i * 6, i * 6 + 6);
    if (Math.hypot(X - x, Y - y, Z - z) < TOL / 5) {
      skip[i] = 1;
      continue;
    }
    const key = hash(cell(x), cell(y), cell(z));
    const at = starts.get(key);
    if (at) at.push(i);
    else starts.set(key, [i]);
    ends.add(hash(cell(X), cell(Y), cell(Z)));
  }
  const next = (x: number, y: number, z: number): number => {
    let best = -1;
    let dist = 3 * TOL; // 番号が偶然重なった遠くの点は拾わない
    const look = (key: number) => {
      const at = starts.get(key);
      if (at) for (const i of at) {
        if (skip[i]) continue;
        const d = Math.hypot(segs[i * 6] - x, segs[i * 6 + 1] - y, segs[i * 6 + 2] - z);
        if (d < dist) {
          best = i;
          dist = d;
        }
      }
    };
    // 隣の三角形と同じ点のことがほとんどなので、同じ升目で見つかればそこで終える
    look(hash(cell(x), cell(y), cell(z)));
    if (dist > 1e-9) near(x, y, z).forEach(look);
    return best;
  };
  const isHead = (i: number) => {
    if (ends.has(hash(cell(segs[i * 6]), cell(segs[i * 6 + 1]), cell(segs[i * 6 + 2])))) return false;
    for (const key of near(segs[i * 6], segs[i * 6 + 1], segs[i * 6 + 2])) if (ends.has(key)) return false;
    return true;
  };
  const loops: Vec3[][] = [];
  const walk = (first: number) => {
    const loop: Vec3[] = [];
    for (let i = first; i >= 0; i = next(segs[i * 6 + 3], segs[i * 6 + 4], segs[i * 6 + 5])) {
      skip[i] = 1;
      loop.push([segs[i * 6], segs[i * 6 + 1], segs[i * 6 + 2]]);
    }
    if (loop.length > 2) loops.push(loop);
  };
  // 開いた列の端から先にたどる
  for (let i = 0; i < n; i++) if (!skip[i] && isHead(i)) walk(i);
  for (let i = 0; i < n; i++) if (!skip[i]) walk(i);
  return loops;
}

const inside = (p: THREE.Vector2, poly: THREE.Vector2[]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = [poly[i], poly[j]];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
};

/** 平面上の線分から面を作る。三角形 (9 個ずつ) の表は normal の向き。 */
export function fillSection(segs: number[], normal: Vec3): number[] {
  const n = new THREE.Vector3(...normal).normalize();
  const x = new THREE.Vector3(Math.abs(n.x) < 0.9 ? 1 : 0, Math.abs(n.x) < 0.9 ? 0 : 1, 0).cross(n).normalize();
  const y = new THREE.Vector3().crossVectors(n, x);
  const loops = chain(segs).map((pts) => ({
    pts,
    flat: pts.map(([a, b, c]) => new THREE.Vector2(a * x.x + b * x.y + c * x.z, a * y.x + b * y.y + c * y.z)),
  }));
  // 入れ子の深さが偶数の輪が外周、奇数の輪が穴
  const within = loops.map((l, i) => loops.flatMap((m, j) => (i !== j && inside(l.flat[0], m.flat) ? [j] : [])));
  const out: number[] = [];
  loops.forEach((outer, i) => {
    if (within[i].length % 2) return;
    const holes = loops.filter((_, j) => within[j].length === within[i].length + 1 && within[j].includes(i));
    const all = [outer, ...holes].flatMap((l) => l.pts);
    const flat = [outer, ...holes].flatMap((l) => l.flat);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(outer.flat, holes.map((h) => h.flat))) {
      const [A, B, C] = [flat[a], flat[b], flat[c]];
      const ccw = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0;
      out.push(...all[a], ...all[ccw ? b : c], ...all[ccw ? c : b]);
    }
  });
  return out;
}

/** つながった三角形の集まりに分ける (同じ位置の頂点はつながっているとみなす)。center は頂点の平均 */
export function islands(positions: ArrayLike<number>, index: ArrayLike<number>): { index: number[]; center: Vec3 }[] {
  const ids = new Map<string, number>();
  const parent: number[] = [];
  const at = Array.from({ length: positions.length / 3 }, (_, i) => {
    const key = [0, 1, 2].map((k) => Math.round(positions[i * 3 + k] * 1e3)).join();
    const id = ids.get(key) ?? parent.push(parent.length) - 1;
    ids.set(key, id);
    return id;
  });
  const root = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let t = 0; t < index.length; t += 3) for (const k of [1, 2]) parent[root(at[index[t + k]])] = root(at[index[t]]);
  const out = new Map<number, { index: number[]; center: Vec3 }>();
  for (let t = 0; t < index.length; t++) {
    const r = root(at[index[t]]);
    const g = out.get(r) ?? { index: [], center: [0, 0, 0] as Vec3 };
    out.set(r, g);
    g.index.push(index[t]);
    for (const k of [0, 1, 2]) g.center[k] += positions[index[t] * 3 + k];
  }
  for (const g of out.values()) g.center = g.center.map((v) => v / g.index.length) as Vec3;
  return [...out.values()];
}

/** 三角形 1 つ分の数を写す (再生中は毎コマ何万回も呼ばれるので、まとめて足す) */
function copy(to: { pos: number[]; nor: number[] }, { pos: p, nor: n }: Soup, o: number): void {
  to.pos.push(p[o], p[o + 1], p[o + 2], p[o + 3], p[o + 4], p[o + 5], p[o + 6], p[o + 7], p[o + 8]);
  to.nor.push(n[o], n[o + 1], n[o + 2], n[o + 3], n[o + 4], n[o + 5], n[o + 6], n[o + 7], n[o + 8]);
}

/** 三角形の列を平面で 2 つに分ける。segs を渡すと切り口の線分を足す。 */
function split(s: Soup, plane: Plane, segs?: number[]): [below: Soup, above: Soup] {
  // 平面が当たらなければ、写さずにそのまま返す
  const count = s.pos.length / 3;
  const all = count > 0 && side(plane, s.pos[0], s.pos[1], s.pos[2]) < 0;
  let i = 1;
  while (i < count && side(plane, s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]) < 0 === all) i++;
  if (i >= count) return all ? [s, empty()] : [empty(), s];
  const out: [Soup, Soup] = [empty(), empty()];
  const v = [0, 0, 0];
  for (let t = 0; t < s.cap.length; t++) {
    const o = t * 9;
    for (let i = 0; i < 3; i++) v[i] = side(plane, s.pos[o + i * 3], s.pos[o + i * 3 + 1], s.pos[o + i * 3 + 2]);
    if (v[0] < 0 === v[1] < 0 && v[1] < 0 === v[2] < 0) {
      const to = out[v[0] < 0 ? 0 : 1];
      copy(to, s, o);
      to.cap.push(s.cap[t]);
      continue;
    }
    const poly: [number[][], number[][]] = [[], []];
    let enter: number[] = [];
    let leave: number[] = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      const P = [...s.pos.slice(o + i * 3, o + i * 3 + 3), ...s.nor.slice(o + i * 3, o + i * 3 + 3)];
      poly[v[i] < 0 ? 0 : 1].push(P);
      if (v[i] < 0 === v[j] < 0) continue;
      const Q = [...s.pos.slice(o + j * 3, o + j * 3 + 3), ...s.nor.slice(o + j * 3, o + j * 3 + 3)];
      // 隣の三角形と同じ点になるよう、いつも below 側の端から補間する
      const [A, B, a, b] = v[i] < 0 ? [P, Q, v[i], v[j]] : [Q, P, v[j], v[i]];
      const X = A.map((q, k) => q + ((B[k] - q) * a) / (a - b));
      poly[0].push(X);
      poly[1].push(X);
      if (v[i] < 0) leave = X;
      else enter = X;
    }
    segs?.push(...leave.slice(0, 3), ...enter.slice(0, 3));
    poly.forEach((pts, k) => {
      for (let i = 1; i + 1 < pts.length; i++) {
        for (const q of [pts[0], pts[i], pts[i + 1]]) {
          out[k].pos.push(q[0], q[1], q[2]);
          out[k].nor.push(q[3], q[4], q[5]);
        }
        out[k].cap.push(s.cap[t]);
      }
    });
  }
  return out;
}

function addCap(s: Soup, tris: number[], n: Vec3, flip: boolean): void {
  const k = flip ? -1 : 1;
  for (let i = 0; i < tris.length; i += 9) {
    for (const j of flip ? [0, 2, 1] : [0, 1, 2]) {
      s.pos.push(tris[i + j * 3], tris[i + j * 3 + 1], tris[i + j * 3 + 2]);
      s.nor.push(n[0] * k, n[1] * k, n[2] * k);
    }
    s.cap.push(true);
  }
}

/**
 * 骨 (閉じたメッシュ) を木の平面で切り、ラベルごとの閉じた形にする。
 */
export function cutSolid(
  positions: ArrayLike<number>,
  normals: ArrayLike<number>,
  index: ArrayLike<number>,
  tree: CutTree,
  f: Axes,
): Map<PieceLabel, THREE.BufferGeometry> {
  const whole = empty();
  for (let i = 0; i < index.length; i++) {
    const v = index[i] * 3;
    whole.pos.push(positions[v], positions[v + 1], positions[v + 2]);
    whole.nor.push(normals[v], normals[v + 1], normals[v + 2]);
    if (i % 3 === 0) whole.cap.push(false);
  }
  // 骨片の多い骨折では、木の同じ枝 (同じ平面) を何度も通る。計算も、あとで切り口を分けるのも、平面ごとに 1 回だけにする
  const planes = new Map<CutPlane, Plane>();
  const toPlane = (cut: CutPlane): Plane => {
    const known = planes.get(cut);
    if (known) return known;
    const { n, k } = cut;
    const len = Math.hypot(...n);
    const w = dirFromLocal(f, [n[0] / len, n[1] / len, n[2] / len]);
    const plane = { n: w, d: k / len + w[0] * f.origin[0] + w[1] * f.origin[1] + w[2] * f.origin[2] };
    planes.set(cut, plane);
    return plane;
  };
  const leaves: [PieceLabel, Soup][] = [];
  /** すべての頂点が平面の表側 (above) にあるか */
  const allAbove = (s: Soup, p: Plane): boolean => {
    for (let i = 0; i < s.pos.length; i += 3) if (side(p, s.pos[i], s.pos[i + 1], s.pos[i + 2]) < 0) return false;
    return true;
  };
  /** 外れたときの行き先 (above) が同じ平面の列は 1 つの骨片を囲む。その骨片に届かない部分は切らずに先へ送る (柱のように平面の多い骨片が並ぶと、枝が掛け算で増えるため) */
  const skipMissed = (s: Soup, t: CutTree, missed: (s: Soup, p: Plane) => boolean): CutTree => {
    while (typeof t !== "string") {
      const miss: CutTree = t.above;
      let q: CutTree = t;
      while (typeof q !== "string" && q.above === miss && !missed(s, toPlane(q.plane))) q = q.below;
      if (typeof q === "string" || q.above !== miss) return t;
      t = miss;
    }
    return t;
  };
  const walk = (s: Soup, from: CutTree) => {
    if (!s.cap.length) return;
    const t = skipMissed(s, from, allAbove);
    if (typeof t === "string") {
      leaves.push([t, s]);
      return;
    }
    const plane = toPlane(t.plane);
    const segs: number[] = [];
    const [below, above] = split(s, plane, segs);
    const cap = fillSection(segs, plane.n);
    addCap(below, cap, plane.n, false);
    addCap(above, cap, plane.n, true);
    walk(below, t.below);
    walk(above, t.above);
  };
  walk(whole, tree);

  const groups = new Map<PieceLabel, { pos: number[]; nor: number[]; cap: boolean[] }>();
  const push = (label: PieceLabel, s: Soup, t: number) => {
    let g = groups.get(label);
    if (!g) groups.set(label, (g = { pos: [], nor: [], cap: [] }));
    copy(g, s, t * 9);
    g.cap.push(s.cap[t]);
  };
  /** 切り口の三角形が平面に乗っているとき、その向こう側 (法線の向き) が表側なら 1、裏側なら -1。乗っていなければ 0 */
  const facing = (s: Soup, t: number, p: Plane): number => {
    const o = t * 9;
    const c = s.nor[o] * p.n[0] + s.nor[o + 1] * p.n[1] + s.nor[o + 2] * p.n[2];
    if (Math.abs(c) < 0.9999) return 0;
    for (let i = o; i < o + 9; i += 3) if (Math.abs(p.n[0] * s.pos[i] + p.n[1] * s.pos[i + 1] + p.n[2] * s.pos[i + 2] - p.d) > 1e-3) return 0;
    return Math.sign(c);
  };
  const capAbove = (s: Soup, p: Plane): boolean => {
    for (let t = 0; t < s.cap.length; t++) {
      const f = facing(s, t, p);
      if (f < 0) return false;
      if (!f) for (let i = t * 9; i < t * 9 + 9; i += 3) if (side(p, s.pos[i], s.pos[i + 1], s.pos[i + 2]) < 0) return false;
    }
    return true;
  };
  /** 切り口を、向こう側がどちらになるかで 2 つに分ける */
  const splitCap = (s: Soup, p: Plane): [Soup, Soup] => {
    const [below, above, rest] = [empty(), empty(), empty()];
    for (let t = 0; t < s.cap.length; t++) {
      const to = [below, rest, above][facing(s, t, p) + 1];
      copy(to, s, t * 9);
      to.cap.push(true);
    }
    return split(rest, p).map((x, i) => {
      const y = [below, above][i];
      return { pos: x.pos.concat(y.pos), nor: x.nor.concat(y.nor), cap: x.cap.concat(y.cap) };
    }) as [Soup, Soup];
  };
  /** 切り口の列を木に通し、label 以外の部分に接する所だけを描く */
  const exposed = (s: Soup, from: CutTree, label: PieceLabel) => {
    if (!s.cap.length) return;
    const t = skipMissed(s, from, capAbove);
    if (typeof t === "string") {
      if (t === label) return;
      for (let i = 0; i < s.cap.length; i++) push(label, s, i);
      return;
    }
    const [below, above] = splitCap(s, toPlane(t.plane));
    exposed(below, t.below, label);
    exposed(above, t.above, label);
  };
  for (const [label, s] of leaves) {
    const caps = empty();
    for (let t = 0; t < s.cap.length; t++) {
      if (!s.cap[t]) {
        push(label, s, t);
        continue;
      }
      copy(caps, s, t * 9);
      caps.cap.push(true);
    }
    // 同じ部分どうしの間にできた仕切りは取り除く (少し向こう側のラベルが同じ切り口)
    exposed(caps, tree, label);
  }
  const out = new Map<PieceLabel, THREE.BufferGeometry>();
  for (const [label, g] of groups) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(g.pos, 3));
    geom.setAttribute("normal", new THREE.Float32BufferAttribute(g.nor, 3));
    geom.userData.cap = g.cap;
    out.set(label, geom);
  }
  return out;
}

/** 2 つの部分に分かれた骨の表面の境目 (切った線)。外へ 0.25 mm 浮かせた線分の列 (6 個ずつ)。切り口の中の線は含めない。b を省くと、a の表面の縁のすべて */
export function cutLine(a: THREE.BufferGeometry, b?: THREE.BufferGeometry): number[] {
  const rim = (g: THREE.BufferGeometry) => {
    const [pos, nor] = [g.getAttribute("position").array, g.getAttribute("normal").array];
    const out = new Map<string, number[]>();
    const cap: boolean[] = g.userData.cap ?? [];
    for (let t = 0; t < pos.length / 9; t++) {
      if (cap[t]) continue;
      for (let i = 0; i < 3; i++) {
        const [p, q] = [t * 9 + i * 3, t * 9 + ((i + 1) % 3) * 3];
        const key = [p, q].map((o) => [0, 1, 2].map((k) => Math.round(pos[o + k] * 500)).join()).sort().join("|");
        if (out.has(key)) out.delete(key); // 表面の三角形 2 つが分け合う辺は境目ではない
        else out.set(key, [p, q].flatMap((o) => [0, 1, 2].map((k) => pos[o + k] + 0.25 * nor[o + k])));
      }
    }
    return out;
  };
  const other = b && rim(b);
  return [...rim(a)].flatMap(([key, seg]) => (!other || other.has(key) ? seg : []));
}

/**
 * 同じ骨の複数の切除を順に当てる。除いた部分はそれ以上切らず、動く部分 (upper など) の残りはその部分のまま。
 */
export function cutSolidAll(
  positions: ArrayLike<number>,
  normals: ArrayLike<number>,
  index: ArrayLike<number>,
  trees: CutTree[],
  f: Axes,
): Map<PieceLabel, THREE.BufferGeometry> {
  const [first, ...rest] = trees;
  let out = cutSolid(positions, normals, index, first, f);
  for (const tree of rest) {
    const parts = new Map<PieceLabel, THREE.BufferGeometry[]>();
    const add = (label: PieceLabel, g: THREE.BufferGeometry) => {
      const at = parts.get(label);
      if (at) at.push(g);
      else parts.set(label, [g]);
    };
    for (const [label, g] of out) {
      if (label === "removed") {
        add(label, g);
        continue;
      }
      const pos = g.getAttribute("position").array;
      for (const [l, piece] of cutSolid(pos, g.getAttribute("normal").array, Uint32Array.from({ length: pos.length / 3 }, (_, i) => i), tree, f)) add(l === "keep" ? label : l, piece);
    }
    out = new Map([...parts].map(([label, list]) => [label, join(list)]));
  }
  return out;
}

function join(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (list.length === 1) return list[0];
  const g = new THREE.BufferGeometry();
  for (const name of ["position", "normal"]) {
    const arrays = list.map((x) => x.getAttribute(name).array as Float32Array);
    const all = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
    let at = 0;
    for (const a of arrays) {
      all.set(a, at);
      at += a.length;
    }
    g.setAttribute(name, new THREE.BufferAttribute(all, 3));
  }
  return g;
}

/** メッシュ (ワールド行列を当てたあと) を高さ y で切った線分。range: 頂点の番号の範囲 (始め, 終わり)。 */
export function sliceAtHeight(geom: THREE.BufferGeometry, m: THREE.Matrix4, y: number, range?: [number, number]): number[] {
  const pos = geom.getAttribute("position").array;
  const index = geom.index?.array;
  const n = index ? index.length : pos.length / 3;
  const e = m.elements;
  const segs: number[] = [];
  const v = [0, 0, 0];
  for (let i = range?.[0] ?? 0; i < (range?.[1] ?? n); i += 3) {
    for (let k = 0; k < 3; k++) {
      const p = (index ? index[i + k] : i + k) * 3;
      const s = e[1] * pos[p] + e[5] * pos[p + 1] + e[9] * pos[p + 2] + e[13] - y;
      v[k] = Math.abs(s) < EPS ? EPS : s;
    }
    if (v[0] < 0 === v[1] < 0 && v[1] < 0 === v[2] < 0) continue;
    let enter: Vec3 = [0, 0, 0];
    let leave: Vec3 = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const j = (k + 1) % 3;
      if (v[k] < 0 === v[j] < 0) continue;
      const [lo, hi] = v[k] < 0 ? [k, j] : [j, k];
      const a = (index ? index[i + lo] : i + lo) * 3;
      const b = (index ? index[i + hi] : i + hi) * 3;
      const t = v[lo] / (v[lo] - v[hi]);
      const q = [0, 1, 2].map((c) => pos[a + c] + (pos[b + c] - pos[a + c]) * t);
      const w: Vec3 = [e[0] * q[0] + e[4] * q[1] + e[8] * q[2] + e[12], y, e[2] * q[0] + e[6] * q[1] + e[10] * q[2] + e[14]];
      if (v[k] < 0) leave = w;
      else enter = w;
    }
    segs.push(...leave, ...enter);
  }
  return segs;
}
