import * as THREE from "three";
import { cupOpening, HIP_JOINT_SPACE, HIP_MIGRATION, type HipShape } from "../hip";
import type { Side, Vec3 } from "../types";
import { MATERIALS, type SceneContext } from "./context";

const v3 = (p: Vec3) => new THREE.Vector3(...p);
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

/** 臼蓋の軟骨 (馬蹄形): 中心の軸からの角度の範囲と、下の切れ込みの半分の角度 (度)。推定 */
const LUNATE = { inner: 32, outer: 84, notch: 38 };
const ROWS = 14;
const COLS = 72;
/** 骨棘の輪の分割数 */
const RING = 160;
const RADIAL = 20;

/** axis を z、ref に近いほうを x とする向き。 */
function basis(axis: THREE.Vector3, ref: THREE.Vector3) {
  const z = axis.clone().normalize();
  const x = ref.clone().addScaledVector(z, -ref.dot(z)).normalize();
  return { x, y: z.clone().cross(x), z };
}

/** polar: 軸からの角度、az: 基準の向きからの角度 (rad) の単位ベクトル。 */
const dirAt = (b: ReturnType<typeof basis>, polar: number, az: number) =>
  b.z.clone().multiplyScalar(Math.cos(polar)).addScaledVector(b.x, Math.sin(polar) * Math.cos(az)).addScaledVector(b.y, Math.sin(polar) * Math.sin(az));

/** 骨棘らしい不規則な凹凸 (0–1)。 */
const bumps = (az: number, seed: number) => 0.5 + 0.22 * Math.sin(3 * az + seed) + 0.16 * Math.sin(7 * az + 2 * seed) + 0.12 * Math.sin(13 * az + 3 * seed);

/** 股関節の軟骨と骨棘。形と大きさは図示のための推定で、骨頭の大きさに合わせる。 */
class HipJoint {
  readonly cartilage: THREE.Mesh;
  readonly femurSpurs: THREE.Mesh;
  readonly rimSpurs: THREE.Mesh;
  private readonly center: THREE.Vector3;
  private readonly r: number;
  private readonly deep: ReturnType<typeof basis>;
  private readonly head: ReturnType<typeof basis>;
  /** 荷重のかかる外上方。骨頭が動いていく向き */
  private readonly load: THREE.Vector3;

  constructor(ctx: SceneContext, readonly side: Side, materials: { cartilage: THREE.Material; bone: THREE.Material }) {
    const s = side === "R" ? -1 : 1;
    const c = ctx.atlas.landmark(`femoral_head_center_${side}`);
    this.center = v3(c.position);
    this.r = c.meta?.radius ?? 23;
    this.deep = basis(v3(cupOpening(side)).negate(), new THREE.Vector3(0, -1, 0));
    this.load = new THREE.Vector3(HIP_MIGRATION[0] * s, HIP_MIGRATION[1], HIP_MIGRATION[2]).normalize();
    this.head = basis(v3(ctx.atlas.landmark(`femoral_head_apex_${side}`).position).sub(this.center), this.load);
    const mesh = (name: string, rows: number, cols: number, material: THREE.Material, /** 骨棘の輪は並ぶ向きが逆なので、面を返す */ reverse = false) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rows * cols * 3), 3));
      const idx: number[] = [];
      for (let i = 0; i < rows - 1; i++) {
        for (let j = 0; j < cols; j++) {
          const [a, b] = [i * cols + j, i * cols + ((j + 1) % cols)];
          idx.push(a, b, a + cols, b, b + cols, a + cols);
        }
      }
      g.setIndex(reverse ? idx.reverse() : idx);
      const m = new THREE.Mesh(g, material);
      m.name = `${name}-${side}`;
      m.matrixAutoUpdate = false;
      m.frustumCulled = false;
      return m;
    };
    // 軟骨は「外の面 → 縁 → 内の面」を 1 周する帯を、馬蹄形に沿って並べる
    this.cartilage = mesh("hip-cartilage", COLS + 1, 2 * (ROWS + 1), materials.cartilage);
    this.femurSpurs = mesh("hip-femur-spurs", RING + 1, RADIAL, materials.bone, true);
    this.rimSpurs = mesh("hip-rim-spurs", RING + 1, RADIAL, materials.bone, true);
    // 断面では骨と同じ色にする
    this.femurSpurs.userData.bony = this.rimSpurs.userData.bony = true;
  }

  shape(h: HipShape): void {
    this.cartilage.visible = h.cartilage > 0.01;
    this.femurSpurs.visible = h.femurSpurs > 0.02;
    this.rimSpurs.visible = h.rimSpurs > 0.02;
    if (this.cartilage.visible) this.shapeCartilage(h.wear);
    const deg = Math.PI / 180;
    if (this.femurSpurs.visible) {
      // 骨頭の縁 (頸部との境) を一周する。外上方と内下方で大きい
      this.shapeRing(this.femurSpurs, this.head, 124 * deg, this.r - 2.4, [0, 2 * Math.PI], (az) => h.femurSpurs * (1.2 + 3.6 * bumps(az, 1) * (0.45 + 0.55 * Math.cos(az) ** 2) + 1.6 * Math.max(0, -Math.cos(az))));
    }
    if (this.rimSpurs.visible) {
      // 臼蓋の縁。下の切れ込みにはなく、外上方で大きい
      const n = LUNATE.notch * deg;
      this.shapeRing(this.rimSpurs, this.deep, 82 * deg, this.r + HIP_JOINT_SPACE + 4, [n, 2 * Math.PI - n], (az) => {
        const up = 0.5 - 0.5 * Math.cos(az);
        return h.rimSpurs * Math.max(0.0025, Math.sin(((az - n) / (2 * Math.PI - 2 * n)) * Math.PI)) ** 0.5 * (1 + 3.6 * bumps(az, 2) * up);
      });
    }
  }

  private shapeCartilage(wear: number): void {
    const pos = this.cartilage.geometry.getAttribute("position") as THREE.BufferAttribute;
    const deg = Math.PI / 180;
    const [p0, p1, n] = [LUNATE.inner * deg, LUNATE.outer * deg, LUNATE.notch * deg];
    const outer = this.r + HIP_JOINT_SPACE;
    const n2 = 2 * (ROWS + 1);
    for (let i = 0; i <= COLS; i++) {
      const u = i / COLS;
      const az = n + u * (2 * Math.PI - 2 * n);
      for (let j = 0; j < n2; j++) {
        const row = j <= ROWS ? j : n2 - 1 - j;
        const w = row / ROWS;
        const d = dirAt(this.deep, p0 + (p1 - p0) * w, az);
        // 縁は薄くして閉じる
        const edge = Math.sqrt(Math.min(1, Math.min(w, 1 - w) * 9)) * Math.sqrt(Math.min(1, Math.min(u, 1 - u) * 24));
        const lost = wear * (0.15 + 0.77 * smooth(0.45, 0.9, d.dot(this.load)));
        const t = (HIP_JOINT_SPACE - 0.2) * (1 - lost) * edge;
        d.multiplyScalar(j <= ROWS ? outer : outer - t).add(this.center);
        pos.setXYZ(i * n2 + j, d.x, d.y, d.z);
      }
    }
    pos.needsUpdate = true;
    this.cartilage.geometry.computeVertexNormals();
  }

  private shapeRing(mesh: THREE.Mesh, b: ReturnType<typeof basis>, polar: number, radius: number, [a0, a1]: [number, number], thick: (az: number) => number): void {
    const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i <= RING; i++) {
      const az = a0 + ((a1 - a0) * i) / RING;
      const out = dirAt(b, polar, az);
      const along = dirAt(b, polar + Math.PI / 2, az);
      const t = thick(az);
      for (let j = 0; j < RADIAL; j++) {
        const th = (-j / RADIAL) * 2 * Math.PI;
        const p = this.center.clone().addScaledVector(out, radius + t * Math.cos(th)).addScaledVector(along, t * 1.15 * Math.sin(th));
        pos.setXYZ(i * RADIAL + j, p.x, p.y, p.z);
      }
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }
}

/** 指定のある股関節をまとめて描き、毎フレーム骨に合わせる。 */
export class HipJoints {
  readonly group = new THREE.Group();
  private readonly cartilageMaterial = MATERIALS.disc();
  private readonly boneMaterial = MATERIALS.ossification();
  private readonly opacity = this.cartilageMaterial.opacity;
  private readonly joints: HipJoint[];

  constructor(ctx: SceneContext, shapes: HipShape[]) {
    this.group.name = "hip-joints";
    this.joints = shapes
      .filter(({ side }) => ctx.atlas.landmarks.has(`femoral_head_apex_${side}`) && ctx.visible(`hip_${side}`) && ctx.visible(`femur_${side}`))
      .map(({ side }) => new HipJoint(ctx, side, { cartilage: this.cartilageMaterial, bone: this.boneMaterial }));
    for (const j of this.joints) this.group.add(j.cartilage, j.femurSpurs, j.rimSpurs);
    this.set(shapes);
  }

  get cartilage(): THREE.Mesh[] {
    return this.joints.map((j) => j.cartilage).filter((m) => m.visible);
  }

  get spurs(): THREE.Mesh[] {
    return this.joints.flatMap((j) => [j.femurSpurs, j.rimSpurs]).filter((m) => m.visible);
  }

  set(shapes: HipShape[]): void {
    for (const j of this.joints) {
      const h = shapes.find((x) => x.side === j.side)!;
      j.shape(h);
      this.cartilageMaterial.opacity = this.opacity * h.cartilage;
    }
  }

  update(ctx: SceneContext): void {
    if (!this.joints.length) return;
    ctx.root.updateWorldMatrix(true, false);
    const inv = ctx.root.matrixWorld.clone().invert();
    for (const j of this.joints) {
      const at = ctx.local(`femoral_head_apex_${j.side}`);
      const follow = (mesh: THREE.Mesh, bone: string) => {
        const seg = ctx.segmentFor(bone, at);
        seg.updateWorldMatrix(true, false);
        mesh.matrix.multiplyMatrices(inv, seg.matrixWorld);
        mesh.matrixWorldNeedsUpdate = true;
      };
      follow(j.cartilage, `hip_${j.side}`);
      follow(j.rimSpurs, `hip_${j.side}`);
      follow(j.femurSpurs, `femur_${j.side}`);
    }
  }

  dispose(): void {
    // 形は SoftTissue がまとめて捨てる
    this.cartilageMaterial.dispose();
    this.boneMaterial.dispose();
  }
}
