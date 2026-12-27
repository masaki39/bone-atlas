import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import type { Locale } from "../i18n";
import { ROOT_FLATTEN, rootExit, rootPath, rootRadius, squeezedPath, type RootSource, type RootStation } from "../roots";
import type { RootSpec } from "../scene";
import { spanAt, type Span } from "../softBlend";
import type { Side, Vec3 } from "../types";
import type { SceneContext } from "./context";

/** ヘルニアの楕円体 (下位椎に乗る)。axes は半径込みの 左・上・前 */
export interface HerniaBody {
  bone: string;
  side?: Side;
  center: Vec3;
  axes: [Vec3, Vec3, Vec3];
  /** 根を押す向き: 脊柱管の中では後ろへ、椎間孔の内外では中心から離れる向きへ */
  push: "back" | "radial";
}

/** ヘルニアの付け根 (椎間板の後縁) の位置。中心から前へ、前後の半径に対する割合 */
export const HERNIA_BASE = 0.625;

const PER_SEGMENT = 5;
const RADIAL = 12;
/** 圧迫された所の、押される向きの太さ (元の半径に対する割合)。図示のための推定値 */
const FLATTEN = ROOT_FLATTEN;

/** 中心線の 1 点。n は押しつぶす向き、rn はその向きの半径、rw は直交する向きの半径 */
export interface RootSample {
  p: THREE.Vector3;
  n: THREE.Vector3;
  rn: number;
  rw: number;
}

/** ワールド (ルート座標) に置いたヘルニア */
interface PosedHernia {
  inv: THREE.Matrix4;
  center: THREE.Vector3;
  back: THREE.Vector3;
  push: HerniaBody["push"];
}

/** 描画で椎骨に結び付ける先。テストでは SceneContext なしで静止姿勢を渡せる */
export type RootPlace = (bone: string, p: Vec3, at?: Vec3) => THREE.Vector3;

/** 根の中心線と断面。ヘルニアに当たる所は外へ押し出し、扁平にする。 */
export function sampleRoot(stations: RootStation[], place: RootPlace, opts: { compressed?: RootSpec["compressed"]; up?: THREE.Vector3; back?: THREE.Vector3; hernias?: PosedHernia[]; amount?: number } = {}): RootSample[] {
  const pts = stations.map((st) => {
    const q = new THREE.Vector3();
    for (const a of st.anchors) q.addScaledVector(place(a.bone, a.p, a.at), a.w);
    return q;
  });
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const N = (pts.length - 1) * PER_SEGMENT;
  const up = opts.up ?? new THREE.Vector3(0, 1, 0);
  const back = opts.back ?? new THREE.Vector3(0, 0, -1);
  const out: RootSample[] = [];
  const flat: number[] = [];
  const shift: THREE.Vector3[] = [];
  for (let i = 0; i <= N; i++) {
    const f = i / PER_SEGMENT;
    const k = Math.min(stations.length - 2, Math.floor(f));
    const e = f - k;
    const p = curve.getPoint(i / N);
    const r = stations[k].radius * (1 - e) + stations[k + 1].radius * e;
    out.push({ p, n: (opts.compressed === "foramen" ? up : back).clone(), rn: r, rw: r });
    const d = new THREE.Vector3();
    for (const h of opts.compressed === "hernia" ? opts.hernias ?? [] : []) {
      const dir = h.push === "back" ? h.back : p.clone().sub(h.center).normalize();
      const s = escape(h, p, dir, r * FLATTEN);
      if (s > d.length()) d.copy(dir).multiplyScalar(s);
    }
    shift.push(d);
    // ヘルニア以外の圧迫は、場所 (外側陥凹 / 椎間孔) ごとに決まった区間を扁平にする
    const zone = opts.compressed === "recess" || opts.compressed === "foramen" ? opts.compressed : null;
    flat.push(zone ? (stations[k].zone === zone ? 1 - e : 0) + (stations[k + 1].zone === zone ? e : 0) : Math.min(1, d.length() / 1.5));
  }
  // 圧迫が加わる・とれる途中
  const amount = opts.amount ?? 1;
  if (amount !== 1) {
    shift.forEach((d) => d.multiplyScalar(amount));
    flat.forEach((x, i) => (flat[i] = x * amount));
  }
  // 押し出しの縁を滑らかにする。中央の押し出し量は減らさない
  for (let pass = 0; pass < 4; pass++) {
    const prev = shift.map((d) => d.clone());
    const pf = [...flat];
    for (let i = 1; i < N; i++) {
      const m = prev[i - 1].clone().add(prev[i + 1]).multiplyScalar(0.5);
      if (m.length() > shift[i].length()) shift[i].copy(m);
      flat[i] = Math.max(flat[i], (pf[i - 1] + pf[i + 1]) / 2);
    }
  }
  out.forEach((o, i) => {
    o.p.add(shift[i]);
    if (shift[i].length() > 0.05) o.n.copy(shift[i]).normalize();
    // 断面積をおおむね保って、つぶれた分だけ幅を広げる
    o.rn *= 1 - (1 - FLATTEN) * flat[i];
    o.rw *= 1 + 0.35 * flat[i];
  });
  return out;
}

/** 点 p を dir へ動かして、margin だけ太らせた楕円体の外に出すのに要る距離 (外なら 0)。 */
function escape(h: PosedHernia, p: THREE.Vector3, dir: THREE.Vector3, margin: number): number {
  const q = p.clone().applyMatrix4(h.inv);
  // 単位球の座標での margin は軸ごとに違うので、最小の半径 (前後) に対する割合で近似する
  const d = dir.clone().transformDirection(h.inv);
  const scale = dir.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(h.inv)).length();
  const R = 1 + margin * scale;
  const c = q.lengthSq() - R * R;
  if (c >= 0) return 0;
  const b = q.dot(d);
  return (-b + Math.sqrt(b * b - c)) / scale;
}

/** 断面が楕円の閉じた管。 */
export function rootGeometry(samples: RootSample[], geom = new THREE.BufferGeometry()): THREE.BufferGeometry {
  const n = samples.length;
  let pos = geom.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!pos) {
    pos = new THREE.BufferAttribute(new Float32Array((n * RADIAL + 2) * 3), 3);
    geom.setAttribute("position", pos);
    const idx: number[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < RADIAL; j++) {
        const a = i * RADIAL + j;
        const b = i * RADIAL + ((j + 1) % RADIAL);
        if (i < n - 1) idx.push(a, b, a + RADIAL, b, b + RADIAL, a + RADIAL);
        else idx.push(n * RADIAL + 1, a, b);
        if (i === 0) idx.push(n * RADIAL, b, a);
      }
    }
    geom.setIndex(idx);
  }
  const u = new THREE.Vector3();
  const w = new THREE.Vector3();
  samples.forEach((o, i) => {
    const tan = samples[Math.min(n - 1, i + 1)].p.clone().sub(samples[Math.max(0, i - 1)].p).normalize();
    u.copy(o.n).addScaledVector(tan, -o.n.dot(tan));
    if (u.lengthSq() < 1e-4) u.set(1, 0, 0).addScaledVector(tan, -tan.x);
    u.normalize();
    w.crossVectors(tan, u);
    for (let j = 0; j < RADIAL; j++) {
      const th = (j / RADIAL) * Math.PI * 2;
      const c = Math.cos(th) * o.rn;
      const s = Math.sin(th) * o.rw;
      pos!.setXYZ(i * RADIAL + j, o.p.x + u.x * c + w.x * s, o.p.y + u.y * c + w.y * s, o.p.z + u.z * c + w.z * s);
    }
  });
  const [a, b] = [samples[0].p, samples[n - 1].p];
  pos.setXYZ(n * RADIAL, a.x, a.y, a.z);
  pos.setXYZ(n * RADIAL + 1, b.x, b.y, b.z);
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/** 神経根の表示名。 */
export const rootName = (root: string, locale: Locale): string => (locale === "ja" ? `${root} 神経根` : `${root} root`);

/** 神経根をまとめて描く。毎フレーム骨に合わせる。 */
export class NerveRoots {
  readonly group = new THREE.Group();
  private readonly items: { spec: RootSpec; side: Side; bone: string; stations: RootStation[]; geom: THREE.BufferGeometry; mesh: THREE.Mesh; label?: CSS2DObject; key: string; press?: Span; amount: number }[] = [];
  private readonly hernias: HerniaBody[];
  /** ヘルニアの大きさ (完成形に対する割合) */
  private sizes: number[] = [];
  private readonly normal = new THREE.MeshStandardMaterial({ color: 0xf2cf5b, roughness: 0.55 });
  private readonly pressed = new THREE.MeshStandardMaterial({ color: 0xff7a00, roughness: 0.5, emissive: 0x4a2200, emissiveIntensity: 0.5 });

  constructor(ctx: SceneContext, specs: RootSpec[], hernias: HerniaBody[], duraWidth: (level: string) => number, locale: Locale) {
    this.group.name = "nerve-roots";
    this.hernias = hernias;
    const src: RootSource = {
      local: (id) => (ctx.atlas.landmarks.has(id) ? ctx.local(id) : null),
      frame: (b) => ctx.frame(b),
      geometry: (b) => ctx.geometry?.(b) ?? null,
      duraWidth,
    };
    for (const spec of specs) {
      const { pedicle } = rootExit(spec.root);
      if (!ctx.visible(pedicle)) continue;
      for (const side of spec.side ? [spec.side] : (["L", "R"] as const)) {
        const rest = rootPath(src, spec.root, side);
        if (!rest) continue;
        const stations = spec.compressed === "foramen" ? squeezedPath(src, spec.root, rest, intoPedicle(ctx, pedicle)) : rest;
        const geom = new THREE.BufferGeometry();
        const mesh = new THREE.Mesh(geom, spec.compressed ? this.pressed : this.normal);
        mesh.name = `root-${spec.root}_${side}`;
        mesh.frustumCulled = false;
        this.group.add(mesh);
        const item: (typeof this.items)[number] = { spec, side, bone: pedicle, stations, geom, mesh, key: "", amount: 1 };
        // 両側に描くときの名前は、側面像の手前になる左だけに付ける
        if (spec.label && side === (spec.side ?? "L")) {
          item.label = makeRootLabel(rootName(spec.root, locale), !!spec.compressed);
          // S1 は L5 の末端のすぐ後ろで終わるので、名前を後ろ下 (左から見て画面の右下) へ逃がす
          if (spec.root === "S1") item.label.center.set(-0.1, -0.3);
          if (spec.labelCenter) item.label.center.set(...spec.labelCenter);
          this.group.add(item.label);
        }
        this.items.push(item);
      }
    }
  }

  /** 圧迫が加わる・とれる途中の、割合 k での強さと色にする。sizes はヘルニアの大きさ */
  setBlend(k: number, press: Map<string, Span>, sizes: number[]): void {
    this.sizes = sizes;
    for (const it of this.items) {
      const span = press.get(`${it.spec.root}_${it.side}`);
      if (!span) continue;
      const amount = spanAt(span, k);
      // ヘルニアが大きくなるときは、大きさに応じて押されるので強さは変えない
      it.amount = it.spec.compressed === "hernia" && span[1] > span[0] ? 1 : amount;
      if (!it.press) {
        it.press = span;
        it.mesh.material = this.pressed.clone();
        this.own.push(it.mesh.material as THREE.MeshStandardMaterial);
      }
      const m = it.mesh.material as THREE.MeshStandardMaterial;
      m.color.copy(this.normal.color).lerp(this.pressed.color, amount);
      m.emissive.copy(this.normal.emissive).lerp(this.pressed.emissive, amount);
      if (it.label) colorRootLabel(it.label.element, amount > 0.5);
    }
  }

  private readonly own: THREE.Material[] = [];

  get labels(): CSS2DObject[] {
    return this.items.flatMap((x) => x.label ?? []);
  }

  get meshes(): THREE.Mesh[] {
    return this.items.map((x) => x.mesh);
  }

  update(ctx: SceneContext): void {
    if (!this.items.length) return;
    const toRoot = new Map<THREE.Object3D, THREE.Matrix4>();
    const rootInv = ctx.root.matrixWorld.clone().invert();
    const matrixOf = (bone: string, at: Vec3) => {
      const seg = ctx.segmentFor(bone, at);
      let m = toRoot.get(seg);
      if (!m) {
        seg.updateWorldMatrix(true, false);
        toRoot.set(seg, (m = rootInv.clone().multiply(seg.matrixWorld)));
      }
      return m;
    };
    const place: RootPlace = (bone, p, at = p) => new THREE.Vector3(...p).applyMatrix4(matrixOf(bone, at));
    const posed = this.hernias.map((h, i) => ({ side: h.side, ...poseHernia(scaleHernia(h, this.sizes[i] ?? 1), matrixOf(h.bone, h.center)) }));
    const grown = this.sizes.map((x) => x.toFixed(3)).join();
    for (const it of this.items) {
      const key = it.stations.map((st) => st.anchors.map((a) => place(a.bone, a.p, a.at).toArray().map((x) => x.toFixed(2)).join()).join(";")).join("|") + (it.spec.compressed ? `${it.amount.toFixed(3)}/${grown}` : "");
      if (key === it.key) continue;
      it.key = key;
      const f = ctx.frame(it.bone)!;
      const m = matrixOf(it.bone, f.origin);
      const dir = (v: Vec3, k: number) => new THREE.Vector3(...v).multiplyScalar(k).transformDirection(m);
      const samples = sampleRoot(it.stations, place, {
        compressed: it.spec.compressed,
        up: dir(f.up, 1),
        back: dir(f.ant, -1),
        amount: it.amount,
        hernias: posed.filter((h) => !h.side || h.side === it.side),
      });
      rootGeometry(samples, it.geom);
      if (it.label) {
        // 名前は末端の少し先に置く
        const [a, b] = [samples[samples.length - 2].p, samples[samples.length - 1].p];
        it.label.position.copy(b).addScaledVector(b.clone().sub(a).normalize(), rootRadius(it.spec.root).nerve + 2);
      }
    }
  }

  dispose(): void {
    for (const it of this.items) {
      it.geom.dispose();
      it.label?.element.remove();
    }
    for (const m of this.own) m.dispose();
    this.normal.dispose();
    this.pressed.dispose();
    this.group.removeFromParent();
  }
}

/** 付け根を動かさずに k 倍の大きさにする。 */
export function scaleHernia(h: HerniaBody, k: number): HerniaBody {
  if (k === 1) return h;
  const mul = (v: Vec3, s: number): Vec3 => [v[0] * s, v[1] * s, v[2] * s];
  const [l, u, a] = h.axes;
  const d = HERNIA_BASE * (1 - k);
  return { ...h, center: [h.center[0] + a[0] * d, h.center[1] + a[1] * d, h.center[2] + a[2] * d], axes: [mul(l, k), mul(u, k), mul(a, k)] };
}

/** ヘルニアを m (骨 → ルート) で置く。 */
export function poseHernia(h: HerniaBody, m: THREE.Matrix4): PosedHernia {
  const basis = new THREE.Matrix4().makeBasis(...(h.axes.map((a) => new THREE.Vector3(...a)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3])).setPosition(...h.center);
  const world = m.clone().multiply(basis);
  return {
    inv: world.clone().invert(),
    center: new THREE.Vector3().setFromMatrixPosition(world),
    back: new THREE.Vector3(...h.axes[2]).negate().transformDirection(m),
    push: h.push,
  };
}

/** いまの姿勢で、骨ローカルの点を椎弓根の骨のローカル座標へ移す関数 */
function intoPedicle(ctx: SceneContext, pedicle: string): (bone: string, p: Vec3, at?: Vec3) => Vec3 {
  const home = ctx.segmentFor(pedicle, ctx.frame(pedicle)!.origin);
  home.updateWorldMatrix(true, false);
  const inv = home.matrixWorld.clone().invert();
  const v = new THREE.Vector3();
  const main = new Map<string, THREE.Object3D>();
  return (bone, p, at) => {
    // 骨の頂点 (at なし) は数が多いので、骨の本体の座標系だけで置く
    let seg = at ? ctx.segmentFor(bone, at) : main.get(bone);
    if (!seg) main.set(bone, (seg = ctx.segmentFor(bone, ctx.frame(bone)?.origin ?? p)));
    if (at || !p) seg.updateWorldMatrix(true, false);
    return v.set(...p).applyMatrix4(seg.matrixWorld).applyMatrix4(inv).toArray() as Vec3;
  };
}

function makeRootLabel(text: string, compressed: boolean): CSS2DObject {
  const el = document.createElement("div");
  el.className = "bone-atlas-label bone-atlas-label--root";
  el.textContent = text;
  Object.assign(el.style, {
    font: "600 12px/1.3 system-ui, sans-serif",
    padding: "1px 5px",
    borderRadius: "3px",
    whiteSpace: "nowrap",
  });
  colorRootLabel(el, compressed);
  return new CSS2DObject(el);
}

function colorRootLabel(el: HTMLElement, compressed: boolean): void {
  el.style.color = compressed ? "#fff" : "#1a1400";
  el.style.background = compressed ? "#c2410c" : "#f2cf5b";
}
