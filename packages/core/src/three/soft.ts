import * as THREE from "three";
import { below, discInfo, endplateKey, fromLocal, regionOf, toLocal, VERTEBRAE, vertebraRange } from "../anatomy";
import type { Locale } from "../i18n";
import type { SoftTissueSpec } from "../scene";
import type { Vec3 } from "../types";
import { flavumColumns, flavumHalf, flavumLateralProfile } from "../flavum";
import { anchorDir, anchorWorld, buildTube, MATERIALS, Strut, type Anchor, type SceneContext } from "./context";
import { NerveRoots, type HerniaBody } from "./roots";

const RING = 28;

/**
 * 硬膜管の半径 (mm)。level は椎骨 ID か "top" (延髄側) / "bottom" (仙骨側)、squeeze は圧迫後に残る径の割合。
 * 頸椎・胸椎・腰椎とも脊柱管の壁から 0.5 mm 以上離して、正常では脊柱管が開いて見えるようにする
 * (頸椎は C4/5 の椎弓上縁が中心線から 4.8 mm、胸椎は T3/4 で 6.3 mm しかない)。
 */
export function duraRadius(level: string, squeeze = 1): number {
  const region = regionOf(level === "top" ? "C1" : level === "bottom" ? "sacrum" : level);
  const base = region === "lumbar" || region === "thoracic" || level === "bottom" ? 5.5 : 4.2;
  return base * Math.max(0.45, squeeze);
}

/**
 * 脊髄の半径 (mm、圧迫前)。頸髄 (頸膨大) は前後径 7 mm ほどで、硬膜管 (4.2 mm) の中に収まる。
 * 胸髄はそれより細く (前後径 6.5 mm ほど)、T11–T12 の腰膨大でまた太くなり、L1 で脊髄円錐として終わる。
 */
export function cordRadius(level: string): number {
  if (level === "top" || level.startsWith("C")) return 3.6;
  if (level === "T11" || level === "T12") return 3.6;
  return 3.3;
}
/**
 * 断面の左右の半径 (mm、圧迫前)。脊髄・硬膜管は左右に長い楕円で、圧迫は前後径だけを減らす (扁平化)。
 * 頸髄は横径 11–12 mm・前後径 7 mm ほど、胸髄は横径 8 mm・前後径 6.5 mm ほど。
 * 硬膜管の横は脊柱管の外側の壁から 0.5 mm 以上離す (頸椎で 7.5 mm、胸椎で 6.3 mm の余裕)。
 */
export function cordWidth(level: string): number {
  if (level === "top" || level.startsWith("C")) return cordRadius(level) * 1.6;
  return cordRadius(level) * 1.25;
}
export function duraWidth(level: string): number {
  const region = regionOf(level === "top" ? "C1" : level === "bottom" ? "sacrum" : level);
  return duraRadius(level) * (region === "cervical" ? 1.5 : 1);
}

/** ヘルニアの位置と大きさ。椎骨の座標系の向きで扁平な楕円体にする (下位椎のローカル座標)。 */
export function herniaBody(ctx: Pick<SceneContext, "atlas" | "frame" | "local">, h: NonNullable<SoftTissueSpec["hernias"]>[number]): HerniaBody | null {
  const info = discInfo(ctx.atlas, h.joint);
  const lower = below(h.joint);
  const f = lower ? ctx.frame(lower) : null;
  if (!info || !lower || !f) return null;
  const post = toLocal(f, ctx.local(`${endplateKey(lower)}_sup_post`));
  const size = h.size ?? 8;
  const s = h.side === "R" ? -1 : 1;
  const outer = h.location === "foraminal" || h.location === "extraforaminal";
  // 頸椎では根が硬膜管のすぐ横から出るので、傍正中の突出も外側 (鉤状突起の内側) に置く (推定)
  const paracentral = regionOf(h.joint) === "cervical" ? 0.55 : 0.32;
  const lOff = { central: 0, paracentral, foraminal: 0.78, extraforaminal: 1.08 }[h.location] * f.halfWidth * s;
  const u = post[1] + info.posteriorHeight / 2 + (h.migration ?? 0);
  const a = post[2] - size * 0.25 + (outer ? 3 : 0);
  const mul = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k];
  return {
    bone: lower,
    // 正中は左右どちらの根にも当たりうる
    side: h.location === "central" ? undefined : h.side ?? "L",
    center: fromLocal(f, [lOff, u, a]),
    axes: [mul(f.left, size * 0.6), mul(f.up, size * 0.55), mul(f.ant, size * 0.4)],
    push: outer ? "radial" : "back",
  };
}

/** 黄色靱帯の、上下の椎弓のあいだの行数 */
const FLAVUM_SPAN = 6;

/** 椎間板・脊髄・ヘルニア・靱帯骨化などをまとめて作り、毎フレーム骨に合わせる。 */
export class SoftTissue {
  readonly group = new THREE.Group();
  private readonly discs: { geom: THREE.BufferGeometry; top: Anchor[]; bottom: Anchor[]; bulge: number }[] = [];
  private readonly struts: Strut[] = [];
  private cord: { anchors: { a: Anchor; b: Anchor; level: string }[]; dura?: THREE.Mesh; cord?: THREE.Mesh; key: string } | null = null;
  private readonly spec: SoftTissueSpec;
  private readonly materials: THREE.Material[] = [];

  private readonly roots: NerveRoots | null = null;

  constructor(ctx: SceneContext, spec: SoftTissueSpec, boneMaterial: THREE.Material, locale: Locale = "en") {
    this.spec = spec;
    this.group.name = "soft-tissue";
    if (spec.discs !== false) this.buildDiscs(ctx, boneMaterial);
    if (spec.cord !== false) this.buildCord(ctx);
    for (const h of spec.hernias ?? []) this.buildHernia(ctx, h);
    if (spec.opll) this.buildOpll(ctx, spec.opll);
    for (const f of spec.flavum ?? []) this.buildFlavum(ctx, f, boneMaterial);
    if (spec.dish) this.buildDish(ctx, spec.dish);
    if (spec.roots?.length) {
      const bodies = (spec.hernias ?? []).map((h) => herniaBody(ctx, h)).filter((h) => h !== null);
      this.roots = new NerveRoots(ctx, spec.roots, bodies, duraWidth, locale);
      this.group.add(this.roots.group);
    }
    this.update(ctx);
  }

  private mat<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  // ------------------------------------------------------------ 椎間板

  private ring(ctx: SceneContext, bone: string, prefix: string, scaleW = 0.95): Anchor[] | null {
    const ids = ["ant", "post", "L", "R"].map((s) => `${prefix}_${s}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return null;
    const f = ctx.frame(bone);
    if (!f) return null;
    const [ant, post, L, R] = ids.map((id) => toLocal(f, ctx.local(id)));
    const c = [(L[0] + R[0]) / 2, (ant[1] + post[1]) / 2, (ant[2] + post[2]) / 2];
    const halfW = Math.min((L[0] - R[0]) / 2, f.halfWidth) * scaleW;
    const front = ant[2] - c[2];
    const back = c[2] - post[2];
    const out: Anchor[] = [];
    for (let i = 0; i < RING; i++) {
      const th = (i / RING) * Math.PI * 2;
      const s = Math.sin(th);
      // 後縁は正中でわずかに凹む (腎臓形)
      const a = s >= 0 ? front * s : back * s * (1 - 0.15 * s * s);
      const u = c[1] + (s >= 0 ? (ant[1] - c[1]) * s : (post[1] - c[1]) * -s);
      out.push({ bone, p: fromLocal(f, [c[0] + halfW * Math.cos(th), u, c[2] + a]) });
    }
    return out;
  }

  private buildDiscs(ctx: SceneContext, boneMaterial: THREE.Material): void {
    const ankylosed = new Set(this.spec.ankylosed ?? []);
    const degen = new Set(this.spec.degenerated ?? []);
    const removed = new Set(this.spec.removed ?? []);
    const normal = this.mat(MATERIALS.disc());
    const degMat = this.mat(MATERIALS.discDegenerated());
    for (const j of VERTEBRAE) {
      const lower = below(j)!;
      if (!discInfo(ctx.atlas, j) || !ctx.visible(j) || !ctx.visible(lower) || removed.has(j)) continue;
      const top = this.ring(ctx, j, `${j}_inf`);
      const bottom = this.ring(ctx, lower, `${endplateKey(lower)}_sup`, lower === "sacrum" ? 0.9 : 0.95);
      if (!top || !bottom) continue;
      const geom = new THREE.BufferGeometry();
      const n = RING;
      geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array((3 * n + 2) * 3), 3));
      const idx: number[] = [];
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < n; i++) {
          const a = r * n + i;
          const b = r * n + ((i + 1) % n);
          idx.push(a, b, a + n, b, b + n, a + n);
        }
      }
      const ct = 3 * n;
      const cb = 3 * n + 1;
      for (let i = 0; i < n; i++) {
        idx.push(ct, (i + 1) % n, i);
        idx.push(cb, 2 * n + i, 2 * n + ((i + 1) % n));
      }
      geom.setIndex(idx);
      const m = ankylosed.has(j) ? boneMaterial : degen.has(j) ? degMat : normal;
      const mesh = new THREE.Mesh(geom, m);
      mesh.name = `disc-${j}`;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.discs.push({ geom, top, bottom, bulge: ankylosed.has(j) ? 0.4 : degen.has(j) ? 2.2 : 1.1 });
    }
  }

  private updateDiscs(ctx: SceneContext): void {
    const v = new THREE.Vector3();
    for (const d of this.discs) {
      const pos = d.geom.getAttribute("position") as THREE.BufferAttribute;
      const n = RING;
      const tops = d.top.map((a) => anchorWorld(ctx, a, new THREE.Vector3()));
      const bots = d.bottom.map((a) => anchorWorld(ctx, a, new THREE.Vector3()));
      const ct = tops.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(n);
      const cb = bots.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(n);
      const cm = ct.clone().add(cb).multiplyScalar(0.5);
      for (let i = 0; i < n; i++) {
        pos.setXYZ(i, tops[i].x, tops[i].y, tops[i].z);
        v.copy(tops[i]).add(bots[i]).multiplyScalar(0.5);
        const out = v.clone().sub(cm);
        const len = out.length();
        if (len > 1e-3) v.addScaledVector(out, d.bulge / len);
        pos.setXYZ(n + i, v.x, v.y, v.z);
        pos.setXYZ(2 * n + i, bots[i].x, bots[i].y, bots[i].z);
      }
      pos.setXYZ(3 * n, ct.x, ct.y, ct.z);
      pos.setXYZ(3 * n + 1, cb.x, cb.y, cb.z);
      pos.needsUpdate = true;
      d.geom.computeVertexNormals();
      d.geom.computeBoundingSphere();
    }
  }

  // ------------------------------------------------------------ 脊髄・硬膜管

  private buildCord(ctx: SceneContext): void {
    const anchors: { a: Anchor; b: Anchor; level: string }[] = [];
    for (const v of VERTEBRAE) {
      if (!ctx.atlas.landmarks.has(`${v}_canal_ant`) || !ctx.visible(v)) continue;
      anchors.push({ a: { bone: v, p: ctx.local(`${v}_canal_ant`) }, b: { bone: v, p: ctx.local(`${v}_canal_post`) }, level: v });
    }
    if (anchors.length < 3) return;
    this.cord = { anchors, key: "" };
  }

  private updateCord(ctx: SceneContext): void {
    const c = this.cord;
    if (!c) return;
    const shift = this.spec.cordCompression ?? {};
    const centers = c.anchors.map(({ a, b }) => anchorWorld(ctx, a).add(anchorWorld(ctx, b)).multiplyScalar(0.5));
    const key = centers.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`).join("|");
    if (key === c.key) return;
    c.key = key;
    // 上下に延長 (延髄側・仙骨側)
    const first = centers[0].clone().add(centers[0].clone().sub(centers[1]).setLength(22));
    const last = centers[centers.length - 1].clone().add(centers[centers.length - 1].clone().sub(centers[centers.length - 2]).setLength(30));
    const pts = [first, ...centers, last];
    const levels = ["top", ...c.anchors.map((x) => x.level), "bottom"];
    const squeeze = (lv: string) => shift[lv] ?? 1;
    const duraR = levels.map((lv) => duraRadius(lv, squeeze(lv)));
    // 脊髄は L1 で終わる (脊髄円錐)
    const endIdx = levels.indexOf("L1") >= 0 ? levels.indexOf("L1") + 1 : levels.length - 1;
    const cordPts = pts.slice(0, endIdx + 1);
    const cordR = levels.slice(0, endIdx + 1).map((lv, i) => {
      const base = cordRadius(lv);
      const taper = i === endIdx ? 0.6 : i === endIdx - 1 ? 2.8 : base;
      return taper * squeeze(lv);
    });
    if (!c.dura) {
      c.dura = new THREE.Mesh(undefined, this.mat(MATERIALS.dura()));
      c.dura.renderOrder = 2;
      c.cord = new THREE.Mesh(undefined, this.mat(MATERIALS.cord()));
      c.dura.name = "dura";
      c.cord.name = "spinal-cord";
      this.group.add(c.cord, c.dura);
    }
    c.dura.geometry.dispose();
    c.cord!.geometry.dispose();
    // 断面の前方向 (各高位の脊柱管の後壁 → 前壁)。延長した両端は隣の高位と同じ
    const aps = c.anchors.map(({ a, b }) => anchorWorld(ctx, a).sub(anchorWorld(ctx, b)).normalize());
    const ap = [aps[0], ...aps, aps[aps.length - 1]];
    const cordW = levels.slice(0, endIdx + 1).map((lv, i) => (i >= endIdx - 1 ? cordR[i] : cordWidth(lv)));
    c.dura.geometry = buildTube(pts, duraR, 14, 6, { ap, widths: levels.map(duraWidth) });
    c.cord!.geometry = buildTube(cordPts, cordR, 14, 6, { ap: ap.slice(0, endIdx + 1), widths: cordW });
  }

  // ------------------------------------------------------------ ヘルニア

  private buildHernia(ctx: SceneContext, h: NonNullable<SoftTissueSpec["hernias"]>[number]): void {
    const body = herniaBody(ctx, h);
    if (!body) return;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), this.mat(MATERIALS.hernia()));
    mesh.name = `hernia-${h.joint}`;
    const [l, u, a] = body.axes.map((v) => new THREE.Vector3(...v));
    const basis = new THREE.Matrix4().makeBasis(l, u, a).setPosition(...body.center);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(basis);
    ctx.segmentFor(body.bone, body.center).add(mesh);
    this.extra.push(mesh);
  }

  private readonly extra: THREE.Object3D[] = [];

  // ------------------------------------------------------------ 後縦靱帯骨化 (OPLL)

  private buildOpll(ctx: SceneContext, o: NonNullable<SoftTissueSpec["opll"]>): void {
    const verts = vertebraRange(o.from, o.to);
    const mat = this.mat(MATERIALS.ossification());
    const n = verts.length;
    const thick = (i: number) => o.thickness * (0.55 + 0.45 * Math.sin((Math.PI * (i + 0.5)) / n));
    verts.forEach((v, i) => {
      const f = ctx.frame(v);
      if (!f || !ctx.atlas.landmarks.has(`${v}_inf_post`)) return;
      const supId = ctx.atlas.landmarks.has(`${v}_sup_post`) ? `${v}_sup_post` : null;
      const back: Vec3 = [-f.ant[0], -f.ant[1], -f.ant[2]];
      const t = thick(i);
      const bodySpan = o.type === "continuous" || o.type === "segmental" || (o.type === "mixed" && i % 2 === 0);
      if (bodySpan && supId) {
        this.addStrut(ctx, { bone: v, p: ctx.local(supId) }, { bone: v, p: ctx.local(`${v}_inf_post`) }, back, 11, t, mat);
      }
      const next = verts[i + 1];
      const discSpan = next && (o.type === "continuous" || (o.type === "mixed" && i % 2 === 0) || (o.type === "circumscribed" && i === Math.floor((n - 1) / 2)));
      if (discSpan) {
        const fn = ctx.frame(next);
        const a = ctx.local(`${v}_inf_post`);
        const b = ctx.local(`${next}_sup_post`);
        const ext = o.type === "circumscribed" ? 4 : 0;
        const aa: Vec3 = [a[0] + f.up[0] * ext, a[1] + f.up[1] * ext, a[2] + f.up[2] * ext];
        const bb: Vec3 = fn ? [b[0] - fn.up[0] * ext, b[1] - fn.up[1] * ext, b[2] - fn.up[2] * ext] : b;
        this.addStrut(ctx, { bone: v, p: aa }, { bone: next, p: bb }, back, 10, o.type === "circumscribed" ? o.thickness : t * 0.9, mat);
      }
    });
  }

  private addStrut(ctx: SceneContext, a: Anchor, b: Anchor, normal: Vec3, width: number, thickness: number, material: THREE.Material, offset?: number): void {
    const s = new Strut({ a, b, normal, width, thickness, offset: offset ?? thickness / 2 + 0.2, material });
    s.mesh.name = "ossification";
    this.struts.push(s);
    this.group.add(s.mesh);
  }

  // ------------------------------------------------------------ 黄色靱帯

  private buildFlavum(ctx: SceneContext, spec: NonNullable<SoftTissueSpec["flavum"]>[number], boneMaterial: THREE.Material): void {
    const lower = below(spec.joint);
    const fu = ctx.frame(spec.joint);
    const fl = lower ? ctx.frame(lower) : null;
    const gu = ctx.geometry?.(spec.joint);
    const gl = lower ? ctx.geometry?.(lower) : null;
    if (!lower || !fu || !fl || !gu || !gl) return;
    const cols = flavumHalf(flavumColumns(fu, gu, fl, gl), spec.side);
    if (cols.length < 3) return;
    const R = 3 + FLAVUM_SPAN + 1;
    const C = cols.length;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2 * C * R * 3), 3));
    const back = (i: number, j: number) => i * R + j;
    const front = (i: number, j: number) => C * R + i * R + j;
    const idx: number[] = [];
    for (let i = 0; i < C - 1; i++) {
      for (let j = 0; j < R - 1; j++) {
        // 列は患者の左へ、行は下へ並ぶ: (列 × 行) は後ろ向き
        idx.push(front(i, j), front(i, j + 1), front(i + 1, j), front(i + 1, j), front(i, j + 1), front(i + 1, j + 1));
        idx.push(back(i, j), back(i + 1, j), back(i, j + 1), back(i + 1, j), back(i + 1, j + 1), back(i, j + 1));
      }
    }
    for (let j = 0; j < R - 1; j++) {
      idx.push(back(0, j), back(0, j + 1), front(0, j), front(0, j), back(0, j + 1), front(0, j + 1));
      const k = C - 1;
      idx.push(back(k, j), front(k, j), back(k, j + 1), front(k, j), front(k, j + 1), back(k, j + 1));
    }
    for (let i = 0; i < C - 1; i++) {
      idx.push(back(i, 0), front(i, 0), back(i + 1, 0), back(i + 1, 0), front(i, 0), front(i + 1, 0));
      const j = R - 1;
      idx.push(back(i, j), back(i + 1, j), front(i, j), back(i + 1, j), front(i + 1, j), front(i, j));
    }
    geom.setIndex(idx);
    const mesh = new THREE.Mesh(geom, spec.ossified ? boneMaterial : this.mat(MATERIALS.flavum()));
    mesh.name = `${spec.ossified ? "oyl" : "flavum"}-${spec.joint}`;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    this.flavum.push({
      geom,
      upperBone: spec.joint,
      lowerBone: lower,
      ant: fu.ant,
      thickness: spec.thickness,
      cols: cols.map((c) => {
        const edge = c.upper[c.upper.length - 1];
        return { s: c.s, upper: c.upper, lower: c.lower, rest: Math.hypot(edge[0] - c.lower[0], edge[1] - c.lower[1], edge[2] - c.lower[2]) };
      }),
    });
  }

  private readonly flavum: { geom: THREE.BufferGeometry; upperBone: string; lowerBone: string; ant: Vec3; thickness: number; cols: { s: number; upper: Vec3[]; lower: Vec3; rest: number }[] }[] = [];

  /** 黄色靱帯: 上位椎弓の前面と下位椎弓の上縁に付き、間は脊柱管へたわむ。縮むほど (椎間板高の減少・伸展) 前へ張り出す。 */
  private updateFlavum(ctx: SceneContext): void {
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (const fl of this.flavum) {
      const pos = fl.geom.getAttribute("position") as THREE.BufferAttribute;
      const R = 3 + FLAVUM_SPAN + 1;
      const C = fl.cols.length;
      fl.cols.forEach((c, i) => {
        const up = c.upper.map((q) => anchorWorld(ctx, { bone: fl.upperBone, p: q }, new THREE.Vector3()));
        const lo = anchorWorld(ctx, { bone: fl.lowerBone, p: c.lower }, new THREE.Vector3());
        anchorDir(ctx, fl.upperBone, c.upper[2], fl.ant, n);
        const t0 = fl.thickness * flavumLateralProfile(c.s);
        const slack = Math.max(0, c.rest - up[2].distanceTo(lo));
        const buckle = 0.2 * t0 + 0.5 * slack;
        const set = (j: number, q: THREE.Vector3, k: number) => {
          pos.setXYZ(i * R + j, q.x, q.y, q.z);
          p.copy(q).addScaledVector(n, t0 * k);
          pos.setXYZ(C * R + i * R + j, p.x, p.y, p.z);
        };
        [0.35, 0.7, 1].forEach((k, j) => set(j, up[j], k));
        for (let m = 1; m <= FLAVUM_SPAN; m++) {
          const t = m / (FLAVUM_SPAN + 1);
          set(2 + m, p.copy(up[2]).lerp(lo, t).addScaledVector(n, buckle * Math.sin(Math.PI * t)).clone(), 1 - 0.4 * t * t);
        }
        set(R - 1, lo, 0.45);
      });
      pos.needsUpdate = true;
      fl.geom.computeVertexNormals();
      fl.geom.computeBoundingSphere();
    }
  }

  // ------------------------------------------------------------ DISH

  private buildDish(ctx: SceneContext, d: { from: string; to: string }): void {
    const verts = vertebraRange(d.from, d.to);
    const mat = this.mat(MATERIALS.ossification());
    const pts: Anchor[] = [];
    for (const v of verts) {
      const f = ctx.frame(v);
      if (!f) continue;
      for (const id of [`${v}_sup_ant`, `${v}_inf_ant`]) {
        if (!ctx.atlas.landmarks.has(id)) continue;
        const [, u, a] = toLocal(f, ctx.local(id));
        // 右前方 (大動脈のある左側は避けて骨化する)
        pts.push({ bone: v, p: fromLocal(f, [-0.42 * f.halfWidth, u, a - 1.5]) });
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const f = ctx.frame(pts[i].bone)!;
      const n: Vec3 = [f.ant[0] - 0.4 * f.left[0], f.ant[1] - 0.4 * f.left[1], f.ant[2] - 0.4 * f.left[2]];
      this.addStrut(ctx, pts[i], pts[i + 1], n, 13, 5, mat, 2);
    }
  }

  /** 水平断で切り口に面を張るもの (脊髄・神経根)。 */
  get sectionMeshes(): THREE.Mesh[] {
    return [...(this.cord?.cord ? [this.cord.cord] : []), ...(this.roots?.meshes ?? [])];
  }

  update(ctx: SceneContext): void {
    this.updateDiscs(ctx);
    this.updateCord(ctx);
    this.updateFlavum(ctx);
    this.roots?.update(ctx);
    for (const s of this.struts) s.update(ctx);
  }

  dispose(): void {
    this.roots?.dispose();
    this.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
    });
    for (const e of this.extra) {
      e.removeFromParent();
      (e as THREE.Mesh).geometry?.dispose();
    }
    this.group.removeFromParent();
    for (const m of this.materials) m.dispose();
  }
}

