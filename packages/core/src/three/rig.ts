import * as THREE from "three";
import { below, discInfo, isVertebra, VERTEBRAE, vertebraFrame } from "../anatomy";
import type { Atlas } from "../atlas";
import { classifyPointAll, laminoplastyHinges, morphPointAll, morphUpperMotion, osteotomyHinge, rotateAboutUp } from "../deform";
import type { JointPose, Pose } from "../pose";
import { fracturedPoint } from "../fracture";
import type { CutSpec, FractureSpec, MorphSpec } from "../scene";
import type { Vec3 } from "../types";
import { add } from "../vec";

/** 骨盤を傾けても動かさない骨 (四肢) */
const LIMB_GROUPS = new Set(["femur", "leg", "foot", "shoulder", "forearm", "hand"]);

/**
 * 骨格の階層。各椎骨は下位の骨に椎間関節 (回転中心 = 椎間板中心) でつながる。
 *
 *   root ─ femur_R / femur_L / 下腿の骨
 *        └ pelvis (股関節軸まわりに回る) ─ hip_R / hip_L
 *            └ sacral (寛骨に対する仙骨の向き。PI を変えるときだけ回る) ─ sacrum
 *            └ J[L5] (L5/S1 関節) ─ I[L5] (L5 の atlas 座標系) ─ L5
 *                                   └ O[L5] (骨切りの回転) ─ U[L5] ─ L5 の上半分
 *                                                                └ J[L4] ─ …
 *
 * I[...] と U[...] はどちらも「その骨の atlas 座標系」なので、メッシュとランドマークは atlas 座標のまま置ける。
 */
export class Rig {
  readonly pelvis = new THREE.Group();
  /** 仙骨と背骨を載せる。S1 上終板の中央まわりに回す */
  private readonly sacral = new THREE.Group();
  private readonly s1: THREE.Vector3 | null;
  private readonly joints = new Map<string, THREE.Group>();
  private readonly inner = new Map<string, THREE.Group>();
  private readonly osteo = new Map<string, THREE.Group>();
  private readonly upper = new Map<string, THREE.Group>();
  private readonly pivots = new Map<string, THREE.Vector3>();
  private readonly bases = new Map<string, THREE.Quaternion>();
  private readonly atlas: Atlas;
  private readonly root: THREE.Object3D;

  constructor(atlas: Atlas, root: THREE.Object3D) {
    this.atlas = atlas;
    this.root = root;
    this.pelvis.name = "pelvis-segment";
    root.add(this.pelvis);
    this.sacral.name = "sacral-segment";
    this.pelvis.add(this.sacral);
    const [ant, post] = ["S1_sup_ant", "S1_sup_post"].map((id) => (atlas.landmarks.has(id) ? new THREE.Vector3(...atlas.point(id)) : null));
    this.s1 = ant && post && ant.add(post).multiplyScalar(0.5);

    const jointInfo = new Map((atlas.manifest.joints ?? []).map((j) => [j.id, j]));
    for (const v of [...VERTEBRAE].reverse()) {
      const lower = below(v)!;
      const parent = lower === "sacrum" ? this.sacral : this.upper.get(lower)!;
      const pivot = new THREE.Vector3(...(jointInfo.get(v)?.pivot ?? atlas.point(`${v}_body_center`)));
      const J = new THREE.Group();
      const I = new THREE.Group();
      const O = new THREE.Group();
      const U = new THREE.Group();
      J.name = `joint-${v}`;
      I.name = `bone-${v}`;
      O.name = `osteotomy-${v}`;
      U.name = `upper-${v}`;
      J.position.copy(pivot);
      I.position.copy(pivot).negate();
      parent.add(J);
      J.add(I);
      I.add(O);
      O.add(U);
      this.joints.set(v, J);
      this.inner.set(v, I);
      this.osteo.set(v, O);
      this.upper.set(v, U);
      this.pivots.set(v, pivot);

      // 関節の座標軸: 上下の椎体中心を結ぶ向き (上)、下位椎の前方 (前)
      const fu = vertebraFrame(atlas, v);
      const fl = vertebraFrame(atlas, lower);
      const up = fu && fl ? new THREE.Vector3(...fu.origin).sub(new THREE.Vector3(...fl.origin)).normalize() : new THREE.Vector3(0, 1, 0);
      const antHint = new THREE.Vector3(...(fl?.ant ?? [0, 0, 1]));
      const ant = antHint.sub(up.clone().multiplyScalar(antHint.dot(up))).normalize();
      const left = new THREE.Vector3().crossVectors(up, ant);
      this.bases.set(v, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(left, up, ant)));
    }
  }

  /** 骨のメッシュ・ランドマークを置くグループ (その骨の atlas 座標系)。 */
  frameOf(bone: string): THREE.Object3D {
    if (this.inner.has(bone)) return this.inner.get(bone)!;
    if (bone === "sacrum") return this.sacral;
    const group = this.atlas.bones.get(bone)?.group;
    return group && LIMB_GROUPS.has(group) ? this.root : this.pelvis;
  }

  /** 骨切り線より上の部分を置くグループ。 */
  upperFrameOf(bone: string): THREE.Object3D {
    return this.upper.get(bone) ?? this.frameOf(bone);
  }

  /** bone より 1 つ下の骨の、上側の座標系 (分離すべり症で取り残される椎弓など)。 */
  lowerFrameOf(bone: string): THREE.Object3D {
    const l = below(bone);
    return l ? this.upperFrameOf(l) : this.frameOf(bone);
  }

  /** ポーズを当てる (指定のない関節は中立に戻る)。 */
  applyPose(pose: Pose): void {
    this.pelvis.rotation.set(THREE.MathUtils.degToRad(pose.pelvicTilt ?? 0), 0, 0);
    this.sacral.rotation.set(THREE.MathUtils.degToRad(pose.pelvicIncidence ?? 0), 0, 0);
    this.sacral.position.set(0, 0, 0);
    if (this.s1 && pose.pelvicIncidence) this.sacral.position.copy(this.s1).sub(this.s1.clone().applyQuaternion(this.sacral.quaternion));
    for (const v of VERTEBRAE) this.applyJoint(v, pose.joints?.[v] ?? {});
  }

  private applyJoint(v: string, jp: JointPose): void {
    const J = this.joints.get(v)!;
    const base = this.bases.get(v)!;
    const d = THREE.MathUtils.degToRad;
    const local = new THREE.Quaternion().setFromEuler(new THREE.Euler(d(jp.flexion ?? 0), d(jp.axialRotation ?? 0), -d(jp.lateralBend ?? 0), "YZX"));
    J.quaternion.copy(base).multiply(local).multiply(base.clone().invert());

    const t = new THREE.Vector3();
    const info = discInfo(this.atlas, v);
    if (info) {
      if (jp.slip) t.addScaledVector(new THREE.Vector3(...info.endplateDir), jp.slip * info.depth);
      if (jp.discHeight) t.addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(base), jp.discHeight * info.height);
    }
    if (jp.lateralShift) t.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(base), jp.lateralShift);
    // C1 と C2 の椎体中心を結ぶ線は後ろへ傾いているので、下位椎そのものの前方向に動かす
    if (jp.anteriorShift) t.addScaledVector(new THREE.Vector3(...(vertebraFrame(this.atlas, below(v)!)?.ant ?? [0, 0, 1])), jp.anteriorShift);
    if (jp.cranialShift) t.addScaledVector(new THREE.Vector3(...(vertebraFrame(this.atlas, below(v)!)?.up ?? [0, 1, 0])), jp.cranialShift);
    J.position.copy(this.pivots.get(v)!).add(t);
  }

  /** 椎骨内の回転 (骨切り・骨折)。hinge を通る axis まわりに angle 度、そのあと drop mm 下げ、shift だけずらす。 */
  setOsteotomy(bone: string, hinge: Vec3, axis: Vec3, angle: number, drop = 0, shift: Vec3 = [0, 0, 0]): void {
    const O = this.osteo.get(bone);
    const U = this.upper.get(bone);
    if (!O || !U) return;
    const h = new THREE.Vector3(...hinge);
    O.position.copy(h).add(new THREE.Vector3(...shift));
    U.position.copy(h).negate();
    O.quaternion.setFromAxisAngle(new THREE.Vector3(...axis).normalize(), THREE.MathUtils.degToRad(angle));
    if (drop) {
      const f = vertebraFrame(this.atlas, bone);
      O.position.addScaledVector(new THREE.Vector3(...(f?.up ?? [0, 1, 0])), -drop);
    }
  }

  /** 変形した椎骨の上の脊柱を、潰れた (傾いた) 上終板に乗せる。 */
  setMorph(m: MorphSpec): void {
    // 終板の破壊は上の脊柱を動かさない (同じ椎骨のつぶれによる動きを消さない)
    if (m.kind === "erosion") return;
    const f = isVertebra(m.bone) ? vertebraFrame(this.atlas, m.bone) : null;
    if (!f) return;
    const mo = morphUpperMotion(m, f);
    this.setOsteotomy(m.bone, mo.hinge, mo.lateral === undefined ? f.left : f.ant, mo.lateral ?? mo.flexion, mo.drop);
  }

  resetOsteotomies(): void {
    for (const [v, O] of this.osteo) {
      O.position.set(0, 0, 0);
      O.quaternion.identity();
      this.upper.get(v)!.position.set(0, 0, 0);
    }
  }
}

/**
 * 画面なしで、ポーズを当てたときのランドマーク位置を引く (計測の確認・テスト・サーバー側計算用)。
 *   const get = posedLookup(atlas, scoliosis([...]));
 *   maxCoronalCobb(get).angle
 * cuts を渡すと、椎骨の中で角度を変える骨切り (PSO・Chance)・歯突起骨折と、外へ開く椎弓・環椎の外側塊の動きも当てる。fractures は四肢の骨折、morphs は椎体の変形 (圧迫骨折・半椎体など)。
 */
export function posedLookup(atlas: Atlas, pose: Pose, cuts: CutSpec[] = [], fractures: FractureSpec[] = [], morphs: MorphSpec[] = []): (id: string) => Vec3 {
  const root = new THREE.Group();
  const rig = new Rig(atlas, root);
  rig.applyPose(pose);
  const frame = (bone: string) => vertebraFrame(atlas, bone);
  for (const m of morphs) rig.setMorph(m);
  const wedges = cuts.filter((c) => c.kind === "pso" || c.kind === "chance" || c.kind === "dens");
  for (const c of wedges) {
    const f = frame(c.bone);
    const h = f && osteotomyHinge(c, f);
    if (h) rig.setOsteotomy(c.bone, h.hinge, f.left, h.flexion, 0, h.shift);
  }
  const hinged = cuts.flatMap((c) => {
    const f = frame(c.bone);
    return f ? laminoplastyHinges(c, f).map((h) => ({ cut: c, f, h })) : [];
  });
  /** 開いた椎弓・外側塊に乗る点を動かす */
  const opened = (bone: string, at: Vec3, p: Vec3): Vec3 => {
    const x = hinged.find((o) => o.cut.bone === bone && classifyPointAll([o.cut], frame, bone, at) === o.h.label);
    if (!x) return p;
    const q = rotateAboutUp(x.f, x.h.hinge, x.h.rotation, p);
    return x.h.shift ? add(q, x.h.shift) : q;
  };
  root.updateMatrixWorld(true);
  return (id: string) => {
    const l = atlas.landmark(id);
    const upper = classifyPointAll(wedges, frame, l.bone, l.position) === "upper";
    const m = morphs.filter((x) => x.bone === l.bone);
    const f = m.length ? frame(l.bone) : null;
    const v = new THREE.Vector3(...fracturedPoint(fractures, atlas, l.bone, opened(l.bone, l.position, f ? morphPointAll(m, f, l.position) : l.position))).applyMatrix4((upper ? rig.upperFrameOf(l.bone) : rig.frameOf(l.bone)).matrixWorld);
    return [v.x, v.y, v.z];
  };
}
